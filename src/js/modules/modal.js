// Универсальные окна: открываются кнопкой [data-modal-open="id"], закрываются
// крестиком / фоном [data-modal-close] и клавишей Esc.

let active = null;

export const openModal = id => {
  const modal = document.getElementById(id);
  if (!modal) return;

  if (active) closeModal();
  active = modal;
  modal.classList.add('modal--open');
  document.body.classList.add('is-locked');
};

export const closeModal = () => {
  if (!active) return;
  active.classList.remove('modal--open');
  active = null;
  document.body.classList.remove('is-locked');
};

export const initModals = () => {
  document.addEventListener('click', e => {
    const opener = e.target.closest('[data-modal-open]');
    if (opener) {
      openModal(opener.dataset.modalOpen);
      return;
    }
    if (e.target.closest('[data-modal-close]')) closeModal();
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeModal();
  });
};
