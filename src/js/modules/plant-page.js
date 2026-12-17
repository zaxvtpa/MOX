import { plants, getPlant, difficultyLabels } from '../../data/plants.js';
import { icon, syncButtons } from './cards.js';
import { formatPrice } from './utils.js';
import { initGallery } from './sliders.js';
import { addToCart } from './store.js';

// Страница растения открывается как plant.html?id=monstera
export const initPlantPage = () => {
  const root = document.getElementById('plant-root');
  if (!root) return;

  const id = new URLSearchParams(location.search).get('id');
  const plant = getPlant(id) || plants[0];
  document.title = `${plant.name} — MOX`;

  root.innerHTML = `
    <div class="plant__gallery">
      <div class="plant__slider">
        <div class="swiper" id="plant-swiper">
          <div class="swiper-wrapper">
            ${[1, 2, 3]
              .map(
                n => `
              <div class="swiper-slide plant__slide">
                <span class="plant__placeholder">${icon('plant')}<span>Фото ${n}</span></span>
                <img class="plant__img" src="/images/plants/${plant.id}-${n}.webp" alt="${plant.name}, фото ${n}" />
              </div>`,
              )
              .join('')}
          </div>
        </div>
      </div>
      <div class="swiper-pagination slider-dots plant__dots"></div>
    </div>

    <div class="plant__info">
      <h1 class="plant__name">${plant.name}</h1>
      <p class="plant__latin">${plant.latin}</p>
      <p class="plant__difficulty">сложность ухода: <strong>${difficultyLabels[plant.difficulty]}</strong></p>
      <p class="plant__intro">${plant.intro}</p>

      <div class="plant__facts">
        <div>${icon('sun', 'plant__fact-icon')}<p class="plant__fact-text">${plant.lightInfo}</p></div>
        <div>${icon('drop', 'plant__fact-icon')}<p class="plant__fact-text">${plant.waterInfo}</p></div>
        <div>${icon('ruler', 'plant__fact-icon')}<p class="plant__fact-text">${plant.sizeInfo}</p></div>
      </div>

      <div class="accordion">
        <button type="button" class="accordion__trigger" aria-expanded="false">Инструкция по уходу<span class="accordion__arrow">⌄</span></button>
        <div class="accordion__body"><div class="accordion__content">
          <ol class="accordion__list">${plant.care.map(c => `<li>${c}</li>`).join('')}</ol>
        </div></div>
      </div>

      <div class="accordion">
        <button type="button" class="accordion__trigger" aria-expanded="false">Что может пойти не так?<span class="accordion__arrow">⌄</span></button>
        <div class="accordion__body"><div class="accordion__content">
          ${plant.problems.map(([q, a]) => `<p class="accordion__q">${q}</p><p>${a}</p>`).join('')}
        </div></div>
      </div>

      <p class="plant__price">${formatPrice(plant.price)}</p>
      <div class="plant__buy">
        <button type="button" class="button plant__buy-btn" id="buy-btn">Купить растение</button>
        <button type="button" class="icon-button plant__icon-btn" data-fav="${plant.id}" aria-label="Добавить в избранное">${icon('bookmark')}</button>
        <button type="button" class="icon-button plant__icon-btn" data-cart="${plant.id}" aria-label="Добавить в корзину">${icon('cart')}</button>
      </div>
    </div>`;

  // фото появляется само, когда в public/images/plants лежит файл <id>-1.webp, <id>-2.webp, <id>-3.webp;
  // пока файла нет, остаётся заглушка
  root.addEventListener(
    'error',
    e => {
      if (e.target.tagName === 'IMG') e.target.remove();
    },
    true,
  );

  initGallery(document.getElementById('plant-swiper'));
  syncButtons();

  // раскрывающиеся блоки: по умолчанию всегда свёрнуты
  root.addEventListener('click', e => {
    const trigger = e.target.closest('.accordion__trigger');
    if (!trigger) return;
    const accordion = trigger.closest('.accordion');
    const open = accordion.classList.toggle('accordion--open');
    trigger.setAttribute('aria-expanded', String(open));
  });

  document.getElementById('buy-btn').addEventListener('click', () => {
    addToCart(plant.id);
    location.href = '/cart.html';
  });
};
