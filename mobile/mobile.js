// A navegação usa os mesmos destinos da página principal, sem carregar a sessão neste site.
const menuButton = document.querySelector('.sanduiche');
const menu = document.querySelector('#gaveta-da-casa');

function setMenu(open) {
  menu.hidden = !open;
  menuButton.setAttribute('aria-expanded', String(open));
}
menuButton.addEventListener('click', () => setMenu(menu.hidden));
document.addEventListener('click', event => {
  if (!menu.hidden && !menuButton.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !menu.hidden) {
    setMenu(false);
    menuButton.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!menu.hidden && !event.target.closest('.c2-barra')) setMenu(false);
});
matchMedia('(min-width: 1180.02px)').addEventListener('change', () => setMenu(false));

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const film = document.querySelector('#filme');
const demoToggle = document.querySelector('.paper-top .play');
const reel = document.querySelector('.showcase');
const slides = [...reel.querySelectorAll('article')];
const reelToggle = reel.querySelector('.play');
let current = 0;
let timer;

function show(index) {
  current = (index + slides.length) % slides.length;
  slides.forEach((slide, i) => slide.setAttribute('aria-hidden', String(i !== current)));
  reel.querySelector('.position').textContent = '0' + (current + 1) + ' / 0' + slides.length;
}

function rotate(on) {
  clearInterval(timer);
  if (on) timer = setInterval(() => show(current + 1), 6500);
  document.querySelector('#destaques').setAttribute('aria-live', on ? 'off' : 'polite');
}

// Fora da tela, na aba oculta ou com uma janela aberta, não se consome vídeo nem tempo de leitura.
function playback(region, button, label, play, pause) {
  let enabled = !reduced.matches && !navigator.connection?.saveData;
  let visible = false;
  let running = false;

  function sync() {
    const next = enabled && visible && !document.hidden && !document.querySelector('dialog[open]');
    if (next !== running) {
      running = next;
      if (running) play();
      else pause();
    }
    button.setAttribute('aria-label', (enabled ? 'Pausar ' : 'Reproduzir ') + label);
    button.querySelector('use').setAttribute('href', enabled ? '#pause' : '#play');
  }
  function stop() { enabled = false; sync(); }
  button.hidden = false;
  button.addEventListener('click', () => { enabled = !enabled; sync(); });
  reduced.addEventListener('change', event => { if (event.matches) stop(); });
  document.addEventListener('visibilitychange', sync);
  const dialogs = new MutationObserver(sync);
  document.querySelectorAll('dialog').forEach(dialog => {
    dialogs.observe(dialog, {attributes:true, attributeFilter:['open']});
  });
  const seen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }, {threshold: 0});
  seen.observe(region);
  sync();
  return stop;
}

if ('IntersectionObserver' in window) {
  film.muted = true;
  const stopVideo = playback(film, demoToggle, 'demonstração', () => {
    film.play().catch(error => {
      if (error.name !== 'AbortError') stopVideo();
    });
  }, () => film.pause());
  film.addEventListener('error', () => {
    stopVideo();
    demoToggle.hidden = true;
  });

  show(0);
  reel.dataset.ready = '';
  reel.querySelector('.reel-controls').hidden = false;
  const stopReel = playback(reel, reelToggle, 'destaques', () => rotate(true), () => rotate(false));
  function step(direction) {
    stopReel();
    show(current + direction);
  }
  reel.querySelector('.back').addEventListener('click', () => step(-1));
  reel.querySelector('.next').addEventListener('click', () => step(1));
  reel.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') step(-1);
    if (event.key === 'ArrowRight') step(1);
  });
  let start;
  reel.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive: true});
  reel.addEventListener('touchend', event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.6)) step(dx < 0 ? 1 : -1);
    start = null;
  }, {passive: true});
}

// Sem suporte a dialog, os links continuam abrindo a imagem ou a loja.
const photo = document.querySelector('#foto');
const store = document.querySelector('#loja');

function openPreview(link, dialog, prepare) {
  if (!dialog?.showModal) return;
  link.setAttribute('aria-haspopup', 'dialog');
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
    prepare?.();
    dialog.showModal();
    event.preventDefault();
  });
}
for (const link of document.querySelectorAll('.shot')) {
  openPreview(link, photo, () => {
    const image = photo.querySelector('img');
    image.src = link.href;
    image.alt = link.querySelector('img').alt;
    photo.querySelector('h2').textContent = link.nextElementSibling.textContent;
  });
}

// Quando a ficha brasileira estiver pública, retirar o aviso e o diálogo #loja.
// Os dois botões passam a ir diretamente à App Store.
if (store) {
  for (const link of document.querySelectorAll('.store')) openPreview(link, store);
  store.querySelector('[href="#demo"]').addEventListener('click', () => {
    store.close();
    demoToggle.focus({preventScroll: true});
  });
}

for (const dialog of document.querySelectorAll('dialog')) {
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
}
