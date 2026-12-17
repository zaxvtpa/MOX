// Карточки тем и статей раскрываются по клику
export const initCare = () => {
  document.addEventListener('click', e => {
    const card = e.target.closest('[data-expand]');
    if (!card) return;
    card.classList.toggle(card.dataset.expand);
  });
};
