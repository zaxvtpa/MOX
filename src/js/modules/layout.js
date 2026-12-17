import { icons } from './icons.js';
import { icon } from './cards.js';
import { cartCount, getFavorites, getUser } from './store.js';
import { showToast } from './toast.js';

const nav = [
  ['/index.html', 'Главная', 'home'],
  ['/catalog.html', 'Каталог', 'catalog'],
  ['/quiz.html', 'Подобрать растение', 'quiz'],
  ['/care.html', 'Уход за растениями', 'care'],
];

// В шапке личного кабинета навигация другая: переходы по блокам страницы
const accountNav = [
  ['#collection', 'Моя коллекция'],
  ['#calendar', 'Календарь ухода'],
  ['/index.html', 'Главная'],
];

const iconLink = (href, name, label, badge) => `
  <a class="icon-button" href="${href}" aria-label="${label}">
    ${icon(name)}${badge ? `<span class="icon-button__badge" data-badge="${badge}"></span>` : ''}
  </a>`;

// Логотип MOX и слоган «не так уж плох» (шрифт Madelyn)
const logo = (cls = '') => `
  <a class="logo ${cls}" href="/index.html" aria-label="MOX — на главную">
    <span class="icon logo__mark">${icons.logo}</span>
    <span class="logo__slogan">не так уж плох</span>
  </a>`;

const favLink = iconLink('/favorites.html', 'bookmark', 'Избранное', 'fav');
const cartLink = iconLink('/cart.html', 'cart', 'Корзина', 'cart');

const isCurrent = href => location.pathname.replace(/\/$/, '/index.html') === href;

const headerHTML = account => {
  const user = getUser();
  const links = account ? accountNav : nav;
  const navHTML = links
    .map(([href, label]) => `<a class="nav-link ${isCurrent(href) ? 'nav-link--current' : ''}" href="${href}">${label}</a>`)
    .join('');

  // без входа иконка аккаунта ведёт на страницу входа
  const profile = iconLink(user ? '/account.html' : '/login.html', 'profile', 'Личный кабинет');

  const right = account
    ? `
      <span class="header__desktop-only">${cartLink}</span>
      <div class="notify">
        <button type="button" class="icon-button" data-notify-toggle aria-label="Уведомления" aria-expanded="false">${icon('bell')}<span class="icon-button__badge" data-notify-count></span></button>
        <div class="notify__panel" data-notify-panel></div>
      </div>
      <span class="header__desktop-only">${favLink}</span>
      <span class="header__user">${user?.name || 'Екатерина'}</span>
      ${profile}`
    : `
      <span class="header__desktop-only">${favLink}</span>
      <span class="header__desktop-only">${cartLink}</span>
      ${user ? '' : '<a class="header__login" href="/login.html">Войти</a>'}
      ${profile}`;

  // на мобилке избранное и корзина стоят справа от бургера
  const leftExtra = `<span class="header__mobile-only">${favLink}</span><span class="header__mobile-only">${cartLink}</span>`;

  return `
  <header class="header ${account ? 'header--account' : ''}">
    <div class="header__inner">
      <div class="header__side header__side--left">
        <button type="button" class="header__burger" data-menu-open aria-label="Открыть меню"><span></span><span></span><span></span></button>
        ${leftExtra}
      </div>
      ${logo('header__logo')}
      <nav class="header__nav" aria-label="Основная навигация">${navHTML}</nav>
      <div class="header__side header__side--right">${right}</div>
    </div>
  </header>

  <div class="menu" id="menu">
    <div class="menu__backdrop" data-menu-close></div>
    <div class="menu__panel" role="dialog" aria-label="Меню">
      <div class="menu__head">
        <span class="menu__title">Меню</span>
        <button type="button" class="menu__close" data-menu-close aria-label="Закрыть меню">✕</button>
      </div>
      ${links.map(([href, label]) => `<a class="menu__link ${isCurrent(href) ? 'menu__link--current' : ''}" href="${href}" data-menu-close>${label}</a>`).join('')}
    </div>
  </div>`;
};

const footerHTML = () => `
  <footer class="footer">
    <div class="footer__inner">
      <div class="footer__top">
        <div class="footer__brand">
          ${logo('logo--footer')}
          <p class="footer__about">Помогаем найти идеальные растения для вашего дома и делаем уход за ними простым и приятным</p>
        </div>
        <div>
          <h3 class="footer__col-title">Навигация</h3>
          <ul class="footer__list">
            <li><a class="footer__link" href="/index.html">Главная</a></li>
            <li><a class="footer__link" href="/catalog.html">Каталог растений</a></li>
            <li><a class="footer__link" href="/quiz.html">Подобрать растение</a></li>
            <li><a class="footer__link" href="/care.html">Уход за растениями</a></li>
            <li><a class="footer__link" href="/account.html">Моя коллекция</a></li>
          </ul>
        </div>
        <div>
          <h3 class="footer__col-title">Покупателям</h3>
          <ul class="footer__list">
            <li><span class="footer__text">Доставка и оплата</span></li>
            <li><span class="footer__text">Возврат и обмен</span></li>
            <li><span class="footer__text">Часто задаваемые вопросы</span></li>
            <li><span class="footer__text">Контакты</span></li>
          </ul>
        </div>
        <div class="footer__contacts">
          <h3 class="footer__col-title">Связаться с нами</h3>
          <ul class="footer__list">
            <li><span class="footer__text">moxneplox@gmail.com</span></li>
            <li><span class="footer__text">+7 (999) 123 - 45 - 67</span></li>
            <li><span class="footer__text">Ежедневно, 10 : 00 - 20 : 00</span></li>
          </ul>
          <h3 class="footer__col-title" style="margin-top:12px">Мы в соцсетях</h3>
          <p class="footer__list"><span class="footer__text">Instagram • Pinterest • Telegram • VK</span></p>
        </div>
      </div>

      <div class="footer__subscribe">
        <div>
          <h3 class="footer__subscribe-title">Подписка на рассылку</h3>
          <p class="footer__subscribe-text">получайте советы по уходу, новости и специальные предложения</p>
        </div>
        <form class="footer__form" data-subscribe novalidate>
          <input class="footer__input" type="text" inputmode="email" placeholder="Введите ваш email" aria-label="Email для рассылки" />
          <button class="footer__submit" type="submit">Подписаться</button>
          <p class="footer__error" data-subscribe-error aria-live="polite"></p>
        </form>
      </div>

      <p class="footer__bottom">
        © 2026 mox. Все права защищены<br />
        <span class="footer__legal">Политика конфиденциальности</span> • <span class="footer__legal">Пользовательские соглашения</span>
      </p>
    </div>
  </footer>`;

// ===== Меню =====
const initMenu = () => {
  const menu = document.getElementById('menu');
  if (!menu) return;

  const open = () => {
    menu.classList.add('menu--open');
    document.body.classList.add('is-locked');
  };
  const close = () => {
    menu.classList.remove('menu--open');
    document.body.classList.remove('is-locked');
  };

  document.addEventListener('click', e => {
    if (e.target.closest('[data-menu-open]')) open();
    else if (e.target.closest('[data-menu-close]')) close();
  });
  document.addEventListener('keydown', e => e.key === 'Escape' && close());
  window.matchMedia('(min-width: 1100px)').addEventListener('change', close);
};

// ===== Подписка на рассылку: в email обязательно должен быть «@» =====
const initSubscribe = () => {
  const form = document.querySelector('[data-subscribe]');
  if (!form) return;

  const input = form.querySelector('input');
  const error = form.querySelector('[data-subscribe-error]');

  input.addEventListener('input', () => {
    input.classList.remove('footer__input--error');
    error.textContent = '';
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const value = input.value.trim();

    if (!value.includes('@') || value.startsWith('@') || value.endsWith('@')) {
      input.classList.add('footer__input--error');
      error.textContent = 'Введите email: в нём должен быть знак @';
      return;
    }

    input.value = '';
    showToast('Вы подписались на рассылку. Спасибо!');
  });
};

// ===== Счётчики на иконках избранного и корзины =====
export const updateBadges = () => {
  const counts = { fav: getFavorites().length, cart: cartCount() };
  document.querySelectorAll('[data-badge]').forEach(el => {
    el.textContent = counts[el.dataset.badge] || '';
  });
};

// Иконки в статичных HTML-страницах: <span data-icon="leaf"></span>
export const hydrateIcons = (root = document) => {
  root.querySelectorAll('[data-icon]').forEach(el => {
    if (!el.innerHTML.trim()) el.innerHTML = icons[el.dataset.icon] || '';
  });
};

export const initLayout = page => {
  const header = document.getElementById('site-header');
  const footer = document.getElementById('site-footer');
  if (header) header.innerHTML = headerHTML(page === 'account');
  if (footer) footer.innerHTML = footerHTML();

  hydrateIcons();
  initMenu();
  initSubscribe();
  updateBadges();
  document.addEventListener('mox:update', updateBadges);
};
