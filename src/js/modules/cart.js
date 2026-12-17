import { getPlant } from '../../data/plants.js';
import { getCart, setQty, clearCart, getUser, getOrders, saveOrder } from './store.js';
import { formatPrice, escapeHTML } from './utils.js';

const FREE_DELIVERY_FROM = 3000;
const PROMOS = { MOX10: 0.1 }; // промокод -> скидка

const delivery = {
  courier: { label: 'Курьером', note: 'завтра, 10:00–20:00', cost: 350 },
  pickup: { label: 'Самовывоз из магазина', note: 'сегодня, бесплатно', cost: 0 },
  post: { label: 'Почтой России', note: '3–7 дней', cost: 250 },
};

const payment = {
  card: 'Картой онлайн',
  sbp: 'Система быстрых платежей',
  cash: 'При получении',
};

export const initCart = () => {
  const root = document.getElementById('cart-root');
  if (!root) return;

  const state = { delivery: 'courier', payment: 'card', promo: '', justOrdered: false };

  const lines = () =>
    getCart()
      .map(item => ({ plant: getPlant(item.id), qty: item.qty }))
      .filter(l => l.plant);

  // Все суммы считаются автоматически
  const totals = () => {
    const subtotal = lines().reduce((sum, l) => sum + l.plant.price * l.qty, 0);
    const discount = Math.round(subtotal * (PROMOS[state.promo] || 0));
    const d = delivery[state.delivery];
    const shipping = state.delivery === 'courier' && subtotal - discount >= FREE_DELIVERY_FROM ? 0 : d.cost;
    return { subtotal, discount, shipping, total: subtotal - discount + (subtotal ? shipping : 0) };
  };

  const radio = (name, value, label, extra, checked) => `
    <label class="checkout__option ${checked ? 'checkout__option--selected' : ''}">
      <input type="radio" name="${name}" value="${value}" ${checked ? 'checked' : ''} />
      <span>${label}${extra ? `<br /><small>${extra}</small>` : ''}</span>
    </label>`;

  const orderHTML = o => `
    <article class="card order">
      <div class="order__head">
        <h3 class="order__title">Заказ № ${o.number}</h3>
        <span class="order__date">${new Date(o.date).toLocaleDateString('ru-RU')}</span>
      </div>
      ${o.items.map(i => `<div class="order__row"><span>${i.name} × ${i.qty}</span><span>${formatPrice(i.price * i.qty)}</span></div>`).join('')}
      ${o.discount ? `<div class="order__row"><span>Скидка</span><span>−${formatPrice(o.discount)}</span></div>` : ''}
      <div class="order__row"><span>Доставка: ${o.delivery}</span><span>${o.shipping ? formatPrice(o.shipping) : 'бесплатно'}</span></div>
      <div class="order__row order__row--total"><span>Итого</span><span>${formatPrice(o.total)}</span></div>
      <p class="order__meta">${escapeHTML(o.name)}, ${escapeHTML(o.phone)}${o.address ? `, ${escapeHTML(o.address)}` : ''}<br />Оплата: ${o.payment}</p>
    </article>`;

  // все оформленные заказы остаются на странице корзины
  const ordersHTML = () => {
    const orders = getOrders();
    if (!orders.length) return '';
    return `
      <section class="orders">
        <h2 class="orders__title">Мои заказы</h2>
        ${state.justOrdered ? '<p class="order__intro">Спасибо за заказ! Мы свяжемся с вами для подтверждения.</p>' : ''}
        ${orders.map(orderHTML).join('')}
      </section>`;
  };

  const render = () => {
    const items = lines();
    // введённые поля сохраняем, чтобы смена количества не стирала форму
    const oldForm = root.querySelector('#checkout');
    const keep = oldForm ? Object.fromEntries(new FormData(oldForm)) : {};

    if (!items.length) {
      root.innerHTML = `
        <div class="cart">
          <div class="card cart__empty">
            <p>В корзине пока пусто</p>
            <a class="button" href="/catalog.html">Перейти в каталог</a>
          </div>
        </div>${ordersHTML()}`;
      return;
    }

    const t = totals();
    const user = getUser();

    root.innerHTML = `
      <div class="cart">
      <div class="cart__list">
        ${items
          .map(
            ({ plant, qty }) => `
          <article class="card cart__item" data-id="${plant.id}">
            <img class="cart__img" src="${plant.gallery[0].src}" alt="${plant.name}" />
            <div>
              <h3 class="cart__name">${plant.name}</h3>
              <p class="cart__latin">${plant.latin}</p>
              <p class="cart__price">${formatPrice(plant.price)}</p>
            </div>
            <div class="cart__bottom">
              <div class="qty">
                <button type="button" class="qty__btn" data-qty="-1" aria-label="Уменьшить количество">−</button>
                <span class="qty__value">${qty}</span>
                <button type="button" class="qty__btn" data-qty="1" aria-label="Увеличить количество">+</button>
              </div>
              <button type="button" class="cart__remove" data-remove>Удалить</button>
            </div>
          </article>`,
          )
          .join('')}
      </div>

      <form class="checkout" id="checkout" novalidate>
        <section class="card checkout__block">
          <h2 class="checkout__title">Контакты</h2>
          <div class="checkout__fields">
            <input class="checkout__input" name="name" placeholder="Имя" value="${escapeHTML(user?.name || '')}" autocomplete="name" />
            <input class="checkout__input" name="phone" placeholder="Телефон" inputmode="tel" autocomplete="tel" />
          </div>
        </section>

        <section class="card checkout__block">
          <h2 class="checkout__title">Доставка</h2>
          <div class="checkout__fields">
            ${Object.entries(delivery)
              .map(([key, d]) => `
                <label class="checkout__option ${state.delivery === key ? 'checkout__option--selected' : ''}">
                  <input type="radio" name="delivery" value="${key}" ${state.delivery === key ? 'checked' : ''} />
                  <span>${d.label}<br /><small>${d.note}</small></span>
                  <span class="checkout__option-cost">${key === 'courier' && t.subtotal - t.discount >= FREE_DELIVERY_FROM ? 'бесплатно' : d.cost ? formatPrice(d.cost) : 'бесплатно'}</span>
                </label>`)
              .join('')}
          </div>
          <div class="checkout__fields" id="address-fields" ${state.delivery === 'pickup' ? 'hidden' : ''} style="margin-top:14px">
            <input class="checkout__input" name="city" placeholder="Город" autocomplete="address-level2" />
            <input class="checkout__input" name="street" placeholder="Улица, дом, квартира" autocomplete="street-address" />
          </div>
          <p class="checkout__note">Бесплатная курьерская доставка от ${formatPrice(FREE_DELIVERY_FROM)}</p>
        </section>

        <section class="card checkout__block">
          <h2 class="checkout__title">Оплата</h2>
          <div class="checkout__fields">
            ${Object.entries(payment).map(([key, label]) => radio('payment', key, label, '', state.payment === key)).join('')}
          </div>
        </section>

        <section class="card checkout__block">
          <h2 class="checkout__title">Промокод</h2>
          <div class="checkout__promo">
            <input class="checkout__input" name="promo" placeholder="Например, MOX10" value="${escapeHTML(state.promo)}" />
            <button type="button" class="button button--sage button--small" data-promo>Применить</button>
          </div>
          <p class="checkout__note ${state.promo ? 'checkout__note--ok' : ''}" id="promo-note">${state.promo ? 'Промокод применён: скидка 10%' : ''}</p>
        </section>

        <section class="card checkout__summary">
          <h2 class="checkout__title">Ваш заказ</h2>
          <div class="checkout__row"><span>Товары (${items.reduce((s, l) => s + l.qty, 0)})</span><span>${formatPrice(t.subtotal)}</span></div>
          ${t.discount ? `<div class="checkout__row"><span>Скидка</span><span>−${formatPrice(t.discount)}</span></div>` : ''}
          <div class="checkout__row"><span>Доставка</span><span>${t.shipping ? formatPrice(t.shipping) : 'бесплатно'}</span></div>
          <div class="checkout__row checkout__row--total"><span>Итого</span><span>${formatPrice(t.total)}</span></div>
          <label class="check" style="margin:16px 0">
            <input class="check__input" type="checkbox" name="agree" />
            <span>Согласен с условиями обработки персональных данных</span>
          </label>
          <p class="checkout__note checkout__note--error" id="order-error"></p>
          <button type="submit" class="button button--block">Оформить заказ</button>
        </section>
      </form>
      </div>${ordersHTML()}`;

    const form = root.querySelector('#checkout');
    ['name', 'phone', 'city', 'street'].forEach(n => {
      if (keep[n]) form.elements[n].value = keep[n];
    });
  };

  // Количество и удаление
  root.addEventListener('click', e => {
    const item = e.target.closest('.cart__item');
    if (item) {
      const id = item.dataset.id;
      const current = getCart().find(i => i.id === id)?.qty || 0;
      const step = e.target.closest('[data-qty]');
      if (step) setQty(id, current + Number(step.dataset.qty));
      if (e.target.closest('[data-remove]')) setQty(id, 0);
      return;
    }

    if (e.target.closest('[data-promo]')) {
      const code = root.querySelector('[name="promo"]').value.trim().toUpperCase();
      const note = root.querySelector('#promo-note');
      if (PROMOS[code]) {
        state.promo = code;
        render();
      } else {
        note.textContent = 'Такого промокода нет';
        note.className = 'checkout__note checkout__note--error';
      }
    }
  });

  // Выбор доставки и оплаты
  root.addEventListener('change', e => {
    if (e.target.name === 'delivery' || e.target.name === 'payment') {
      state[e.target.name] = e.target.value;
      render();
    }
  });

  // Оформление заказа
  root.addEventListener('submit', e => {
    e.preventDefault();
    const form = e.target;
    const f = form.elements;
    const error = form.querySelector('#order-error');
    const fail = (field, text) => {
      f[field]?.classList.add('checkout__input--error');
      error.textContent = text;
    };

    form.querySelectorAll('.checkout__input').forEach(i => i.classList.remove('checkout__input--error'));
    error.textContent = '';

    if (!f.name.value.trim()) return fail('name', 'Укажите имя');
    if (f.phone.value.replace(/\D/g, '').length < 10) return fail('phone', 'Введите телефон полностью');
    if (state.delivery !== 'pickup') {
      if (!f.city.value.trim()) return fail('city', 'Укажите город');
      if (!f.street.value.trim()) return fail('street', 'Укажите адрес доставки');
    }
    if (!f.agree.checked) return (error.textContent = 'Подтвердите согласие на обработку данных');

    const t = totals();
    const number = Math.floor(100000 + Math.random() * 900000);
    saveOrder({
      number,
      date: new Date().toISOString(),
      items: lines().map(l => ({ name: l.plant.name, qty: l.qty, price: l.plant.price })),
      discount: t.discount,
      shipping: t.shipping,
      total: t.total,
      delivery: delivery[state.delivery].label,
      payment: payment[state.payment],
      name: f.name.value.trim(),
      phone: f.phone.value.trim(),
      address: state.delivery === 'pickup' ? '' : `${f.city.value.trim()}, ${f.street.value.trim()}`,
    });
    state.justOrdered = true;
    state.promo = '';
    clearCart(); // корзина очищается, заказ остаётся в разделе «Мои заказы»
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  document.addEventListener('mox:update', () => {
    // перерисовываем только при изменении состава корзины
    if (!document.activeElement?.closest?.('#checkout')) render();
  });

  render();
};
