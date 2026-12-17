import Swiper from 'swiper';
import { Pagination } from 'swiper/modules';

// Слайдеры только на мобилке (до 1100px). На десктопе это обычная сетка:
// при ресайзе вверх слайдер уничтожается, вниз — создаётся заново.
const mobileQuery = window.matchMedia('(max-width: 1099px)');
const sliders = new Map(); // элемент -> экземпляр Swiper | null
let listening = false;

const toggle = () => {
  sliders.forEach((instance, el) => {
    if (mobileQuery.matches && !instance) {
      sliders.set(
        el,
        new Swiper(el, {
          modules: [Pagination],
          // по одной карточке: соседние не выглядывают из краёв
          slidesPerView: 1,
          spaceBetween: 16,
          observer: true,
          pagination: { el: el.querySelector('.swiper-pagination'), clickable: true },
        }),
      );
    } else if (!mobileQuery.matches && instance) {
      instance.destroy(true, true);
      sliders.set(el, null);
    }
  });
};

// Можно вызывать повторно после динамической отрисовки (например, результаты опроса)
export const initMobileSliders = (root = document) => {
  root.querySelectorAll('[data-mobile-swiper]').forEach(el => {
    if (!sliders.has(el)) sliders.set(el, null);
  });

  // удаляем из списка элементы, которых уже нет на странице
  sliders.forEach((instance, el) => {
    if (!document.body.contains(el)) {
      instance?.destroy(true, true);
      sliders.delete(el);
    }
  });

  toggle();

  if (!listening) {
    mobileQuery.addEventListener('change', toggle);
    listening = true;
  }
};

// Слайдер фотографий на странице растения: работает на всех экранах
export const initGallery = el => {
  return new Swiper(el, {
    modules: [Pagination],
    slidesPerView: 1,
    spaceBetween: 0,
    pagination: { el: el.closest('.plant__gallery').querySelector('.swiper-pagination'), clickable: true },
  });
};

// Пересчитать слайдеры после того, как содержимое перерисовали
export const updateSliders = () => {
  sliders.forEach(instance => instance?.update());
};
