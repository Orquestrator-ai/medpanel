// Os exemplos são os mesmos da apresentação do aplicativo, sem entrada de dados.
const models = {
  '/soap': ['SOAP', 'Subjetivo', 'Objetivo', 'Avaliação', 'Plano'],
  '/anamnese': ['Anamnese geral', 'Identificação', 'Queixa principal', 'História da doença atual', 'Antecedentes'],
  '/alta': ['Alta hospitalar', 'Diagnóstico', 'Internação', 'Resumo', 'Procedimentos']
};

const demo = document.querySelector('.example');
const shortcuts = document.querySelectorAll('.shortcuts button');

for (const button of shortcuts) {
  button.addEventListener('click', () => {
    const [title, ...fields] = models[button.textContent.trim()];
    for (const item of shortcuts) item.setAttribute('aria-pressed', String(item === button));
    demo.querySelector('p').textContent = title;
    demo.querySelector('ul').replaceChildren(...fields.map(field => {
      const row = document.createElement('li');
      row.textContent = field;
      return row;
    }));
  });
}
document.querySelector('.pad').hidden = false;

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
    document.querySelector('.shortcuts [aria-pressed="true"]').focus({preventScroll: true});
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
