import { icons } from './icons.js';
import { formatPrice } from './utils.js';
import { toggleFavorite, addToCart, isFavorite, isInCart } from './store.js';
import { showToast } from './toast.js';
import { getPlant } from '../../data/plants.js';

export const icon = (name, extra = '') => `<span class="icon ${extra}">${icons[name]}</span>`;

// Карточка растения (каталог, главная, избранное, результаты опроса)
export const plantCard = p => `
  <article class="plant-card" data-plant="${p.id}">
    <div class="plant-card__media">
      <img class="plant-card__image" src="${p.gallery[0].src}" alt="${p.name}" loading="lazy" />
    </div>
    <h3 class="plant-card__title">${p.name}</h3>
    <p class="plant-card__latin">${p.latin}</p>
    <span class="plant-card__badge plant-card__badge--${p.difficulty}">${p.difficulty}</span>
    <div class="plant-card__light">${icon('sun', 'plant-card__light-icon')}<span>${p.lightText}</span></div>
    <div class="plant-card__row">
      <span class="plant-card__price">${formatPrice(p.price)}</span>
      <div class="plant-card__actions">
        <button type="button" class="icon-button" data-fav="${p.id}" aria-label="Добавить ${p.name} в избранное">${icon('bookmark')}</button>
        <button type="button" class="icon-button" data-cart="${p.id}" aria-label="Добавить ${p.name} в корзину">${icon('cart')}</button>
      </div>
    </div>
    <a class="button button--small plant-card__more" href="/plant.html?id=${p.id}">
      <span>Подробнее</span>${icon('leaf', 'icon--leaf button__icon')}
    </a>
  </article>`;

export const renderCards = (container, list) => {
  container.innerHTML = list.map(plantCard).join('');
  syncButtons();
};

// Подсвечиваем кнопки «избранное» и «корзина» у тех растений, что уже добавлены
export const syncButtons = () => {
  document.querySelectorAll('[data-fav]').forEach(btn => {
    btn.classList.toggle('icon-button--active', isFavorite(btn.dataset.fav));
  });
  document.querySelectorAll('[data-cart]').forEach(btn => {
    btn.classList.toggle('icon-button--active', isInCart(btn.dataset.cart));
  });
};

// Один обработчик на весь документ (делегирование) для кнопок на любых карточках
export const initCardActions = () => {
  document.addEventListener('click', e => {
    const fav = e.target.closest('[data-fav]');
    if (fav) {
      const plant = getPlant(fav.dataset.fav);
      const added = toggleFavorite(fav.dataset.fav);
      showToast(added ? `${plant.name} добавлена в избранное` : `${plant.name} удалена из избранного`);
      return;
    }

    const cart = e.target.closest('[data-cart]');
    if (cart) {
      const plant = getPlant(cart.dataset.cart);
      addToCart(cart.dataset.cart);
      showToast(`${plant.name} добавлена в корзину`);
    }
  });

  document.addEventListener('mox:update', syncButtons);
  syncButtons();
};
