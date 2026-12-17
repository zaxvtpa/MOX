// Точка входа для всех страниц. Какую логику запускать, определяет data-page у <body>.
import 'normalize.css';
import 'swiper/css';
import 'swiper/css/pagination';
// наши стили подключаем после swiper/css, чтобы они перебивали стили библиотеки
import '../styles/main.scss';

import { initLayout, hydrateIcons } from './modules/layout.js';
import { initModals } from './modules/modal.js';
import { initCardActions, renderCards } from './modules/cards.js';
import { initMobileSliders, updateSliders } from './modules/sliders.js';
import { initCatalog } from './modules/catalog.js';
import { initQuiz } from './modules/quiz.js';
import { initPlantPage } from './modules/plant-page.js';
import { initCare } from './modules/care.js';
import { initCart } from './modules/cart.js';
import { initFavorites } from './modules/favorites.js';
import { initLogin } from './modules/login.js';
import { initAccount } from './modules/account.js';
import { plants } from '../data/plants.js';

const page = document.body.dataset.page;

document.addEventListener('DOMContentLoaded', () => {
  initLayout(page);
  initModals();
  initCardActions();

  if (page === 'home') {
    // на главной: 4 популярных растения
    const popular = document.getElementById('popular-grid');
    renderCards(popular, ['monstera', 'sansevieria', 'zamioculcas', 'spathiphyllum'].map(id => plants.find(p => p.id === id)));
  }
  if (page === 'catalog') initCatalog();
  if (page === 'quiz') initQuiz();
  if (page === 'plant') initPlantPage();
  if (page === 'care') initCare();
  if (page === 'cart') initCart();
  if (page === 'favorites') initFavorites();
  if (page === 'login') initLogin();
  if (page === 'account') {
    initAccount();
    document.addEventListener('mox:account-rendered', () => {
      hydrateIcons();
      initMobileSliders();
      updateSliders();
    });
  }

  hydrateIcons();
  initMobileSliders();

  // показываем страницу, когда шрифты и вёрстка готовы: так нет вспышки «голой» страницы
  const reveal = () => requestAnimationFrame(() => document.documentElement.classList.remove('is-loading'));
  (document.fonts?.ready ?? Promise.resolve()).then(reveal);
});
