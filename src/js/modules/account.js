import { plants, getPlant } from '../../data/plants.js';
import { icon } from './cards.js';
import { hydrateIcons } from './layout.js';
import { storage, getUser, logout } from './store.js';
import { openModal, closeModal } from './modal.js';
import { showToast } from './toast.js';
import { today, addDays, diffDays, toISO, fromISO, formatShort, months, monthsGenitive, relativeDay } from './utils.js';

// ===== Данные коллекции (демо) =====
// Сроки полива и подкормки берутся из справочника растений (поля waterEvery / feedEvery),
// даты «последний полив» и т.п. придуманы и считаются от сегодняшнего дня.
const seed = () => {
  const d = n => toISO(addDays(today(), n));
  return [
    { id: 'monstera', added: d(-97), watered: d(0), fed: d(-10), state: 'отличное', repot: d(9) },
    { id: 'sansevieria', added: d(-18), watered: d(-17), fed: d(-5), state: 'удовлетворительное' },
    { id: 'zamioculcas', added: d(-18), watered: d(-14), fed: d(-20), state: 'хорошее' },
    { id: 'spathiphyllum', added: d(-3), watered: d(-5), fed: d(-3), state: 'отличное' },
    { id: 'epipremnum', added: d(-60), watered: d(-3), fed: d(-15), state: 'хорошее', prune: d(11) },
    { id: 'chlorophytum', added: d(-75), watered: d(-6), fed: d(-12), state: 'хорошее' },
    { id: 'ficus', added: d(-50), watered: d(-2), fed: d(-28), state: 'отличное', prune: d(6) },
    { id: 'dracaena', added: d(-40), watered: d(-4), fed: d(-8), state: 'хорошее', repot: d(20) },
  ];
};

const accusative = {
  monstera: 'монстеру', sansevieria: 'сансевиерию', zamioculcas: 'замиокулькас', spathiphyllum: 'спатифиллум',
  epipremnum: 'эпипремнум', chlorophytum: 'хлорофитум', calathea: 'калатею', ficus: 'фикус',
  dracaena: 'драцену', peperomia: 'пеперомию', anthurium: 'антуриум', areca: 'пальму арека',
};

const taskTypes = {
  water: { verb: 'Полить', icon: 'drop', photo: '/images/account/drops.webp', color: 'water', label: 'Полив' },
  feed: { verb: 'Подкормить', icon: 'care', photo: '/images/account/hand.webp', color: 'feed', label: 'Подкормка' },
  repot: { verb: 'Пересадить', icon: 'plant', photo: '/images/account/soil.webp', color: 'repot', label: 'Пересадка' },
  prune: { verb: 'Обрезать', icon: 'ruler', photo: '/images/home/monstera-leaves.webp', color: 'prune', label: 'Обрезка' },
};

const getCollection = () => {
  let list = storage.read('mox_collection', null);
  if (!list) {
    list = seed();
    storage.write('mox_collection', list);
  }
  return list;
};

const getDone = () => storage.read('mox_tasks_done', {});

// Какие задачи приходятся на выбранную дату
const tasksOn = date => {
  const result = [];
  getCollection().forEach(item => {
    const plant = getPlant(item.id);
    if (!plant) return;
    const add = type => result.push({ type, plant, key: `${toISO(date)}|${plant.id}|${type}` });

    const w = diffDays(date, fromISO(item.watered));
    if (w >= 0 && w % plant.waterEvery === 0) add('water');
    const f = diffDays(date, fromISO(item.fed));
    if (f > 0 && f % plant.feedEvery === 0) add('feed');
    if (item.repot && toISO(date) === item.repot) add('repot');
    if (item.prune && toISO(date) === item.prune) add('prune');
  });
  return result;
};

const isDone = (task, date) => {
  const done = getDone();
  if (task.key in done) return done[task.key];
  return diffDays(date, today()) < 0; // прошедшие дни считаем выполненными
};

const nextWater = item => addDays(fromISO(item.watered), getPlant(item.id).waterEvery);
const nextFeed = item => addDays(fromISO(item.fed), getPlant(item.id).feedEvery);

const dayLabel = date => {
  const n = diffDays(date, today());
  if (n === 0) return 'Сегодня';
  if (n === 1) return 'Завтра';
  if (n > 1 && n < 7) return `Через ${n} ${n < 5 ? 'дня' : 'дней'}`;
  return `${date.getDate()} ${monthsGenitive[date.getMonth()]}`;
};

export const initAccount = () => {
  const root = document.getElementById('account-root');
  if (!root) return;

  // личный кабинет только для вошедших: иначе — на страницу входа
  if (!getUser()) {
    location.replace('/login.html');
    return;
  }

  const cal = { view: 'month', cursor: today(), selected: null };

  // ---------- Приветствие и сводка ----------
  const renderSummary = () => {
    const user = getUser();
    document.getElementById('greeting-name').textContent = `Привет, ${user?.name || 'Екатерина'}!`;

    const list = getCollection();
    const t = today();
    const stats = [
      ['Всего растений', list.length],
      ['Нужно полить', list.filter(i => diffDays(nextWater(i), t) <= 0).length],
      ['Скоро подкормка', list.filter(i => diffDays(nextFeed(i), t) >= 0 && diffDays(nextFeed(i), t) <= 3).length],
      ['Новые растения', list.filter(i => diffDays(t, fromISO(i.added)) <= 30).length],
    ];

    document.getElementById('stats').innerHTML = stats
      .map(([label, value]) => `
        <div class="swiper-slide"><div class="stats__item"><span class="stats__label">${label}</span><span class="stats__value">${value}</span></div></div>`)
      .join('');
  };

  // ---------- Коллекция ----------
  const renderCollection = () => {
    const t = today();
    document.getElementById('collection-grid').innerHTML = getCollection()
      .map(item => {
        const plant = getPlant(item.id);
        const days = diffDays(nextWater(item), t);
        return `
        <div class="swiper-slide">
          <article class="collection__card">
            <button type="button" class="collection__delete" data-remove="${plant.id}" aria-label="Удалить ${plant.name} из коллекции">✕</button>
            <div class="collection__media"><img class="collection__img" src="${plant.gallery[0].src}" alt="${plant.name}" loading="lazy" /></div>
            <h3 class="collection__name">${plant.name}</h3>
            <p class="collection__latin">${plant.latin}</p>
            <p class="collection__date">дата добавления: ${formatShort(fromISO(item.added))}</p>
            <p class="collection__state">состояние: ${item.state}</p>
            <p class="collection__water ${days <= 0 ? 'collection__water--soon' : ''}">${icon('drop')}<span>${relativeDay(days)}</span></p>
            <a class="button button--small" href="/plant.html?id=${plant.id}"><span>Открыть растение</span></a>
          </article>
        </div>`;
      })
      .join('');
  };

  // ---------- Календарь ----------
  const weekStart = date => addDays(date, -((date.getDay() + 6) % 7)); // понедельник

  const renderCalendar = () => {
    const box = document.getElementById('calendar-box');
    const isWeek = cal.view === 'week';
    const start = isWeek ? weekStart(cal.cursor) : weekStart(new Date(cal.cursor.getFullYear(), cal.cursor.getMonth(), 1));
    const t = today();

    const title = isWeek
      ? `${start.getDate()} ${monthsGenitive[start.getMonth()]} — ${addDays(start, 6).getDate()} ${monthsGenitive[addDays(start, 6).getMonth()]}`
      : `${months[cal.cursor.getMonth()]} ${cal.cursor.getFullYear()}`;

    const mark = type => icon(taskTypes[type].icon, `calendar__mark calendar__mark--${taskTypes[type].color}`);
    const cell = (date, muted) => {
      const tasks = tasksOn(date);
      const classes = [
        'calendar__day',
        diffDays(date, t) === 0 ? 'calendar__day--today' : '',
        cal.selected && toISO(date) === toISO(cal.selected) ? 'calendar__day--selected' : '',
      ].join(' ');
      const marks = [...new Set(tasks.map(x => x.type))].map(mark).join('');
      return `<button type="button" class="${classes}" data-date="${toISO(date)}" aria-label="${date.getDate()} ${monthsGenitive[date.getMonth()]}">${date.getDate()}<span class="calendar__dots">${marks}</span></button>`;
    };

    let cells = '';
    if (isWeek) {
      for (let i = 0; i < 7; i += 1) cells += cell(addDays(start, i));
    } else {
      // месяц: пустые клетки до 1-го числа и только дни этого месяца
      const first = new Date(cal.cursor.getFullYear(), cal.cursor.getMonth(), 1);
      const lastDay = new Date(cal.cursor.getFullYear(), cal.cursor.getMonth() + 1, 0).getDate();
      cells += '<span class="calendar__day calendar__day--empty"></span>'.repeat((first.getDay() + 6) % 7);
      for (let d = 1; d <= lastDay; d += 1) cells += cell(new Date(first.getFullYear(), first.getMonth(), d));
    }

    box.className = `calendar ${isWeek ? 'calendar--week' : ''}`;
    box.innerHTML = `
      <div class="calendar__bar">
        <div class="calendar__nav">
          <button type="button" class="calendar__arrow" data-cal="prev" aria-label="Назад">‹</button>
          <span class="calendar__month">${title}</span>
          <button type="button" class="calendar__arrow" data-cal="next" aria-label="Вперёд">›</button>
        </div>
        <div class="calendar__switch">
          <button type="button" class="calendar__switch-btn ${!isWeek ? 'calendar__switch-btn--active' : ''}" data-view="month">Месяц</button>
          <button type="button" class="calendar__switch-btn ${isWeek ? 'calendar__switch-btn--active' : ''}" data-view="week">Неделя</button>
        </div>
      </div>
      <div class="calendar__weekdays">${['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map(d => `<span>${d}</span>`).join('')}</div>
      <div class="calendar__grid">${cells}</div>
      <div class="calendar__legend">
        ${Object.values(taskTypes).map(x => `<span class="calendar__legend-item">${icon(x.icon, `calendar__mark calendar__mark--${x.color}`)}${x.label}</span>`).join('')}
      </div>`;
  };

  // ---------- Задачи выбранного дня ----------
  const renderTasks = () => {
    const box = document.getElementById('tasks');
    const section = document.getElementById('tasks-section');

    // карточки задач появляются только после выбора дня
    section.hidden = !cal.selected;
    if (!cal.selected) return;

    const tasks = tasksOn(cal.selected);
    if (!tasks.length) {
      box.innerHTML = `<p class="tasks__hint">На ${cal.selected.getDate()} ${monthsGenitive[cal.selected.getMonth()]} задач нет. Можно отдохнуть 🌿</p>`;
      return;
    }

    box.innerHTML = tasks
      .map((task, i) => {
        const type = taskTypes[task.type];
        const done = isDone(task, cal.selected);
        return `
        <div class="swiper-slide">
          <article class="task ${i % 2 ? 'task--dark' : ''}">
            <div class="task__when">${icon(type.icon, 'task__icon')}<span>${dayLabel(cal.selected)}</span></div>
            <div class="task__main">
              <span>${type.verb} ${accusative[task.plant.id]}</span>
              <button type="button" class="task__status ${done ? 'task__status--done' : ''}" data-task="${task.key}" aria-pressed="${done}">${done ? 'Выполнено' : 'Не выполнено'}</button>
            </div>
            <img class="task__photo" src="${type.photo}" alt="" loading="lazy" />
          </article>
        </div>`;
      })
      .join('');
  };

  // ---------- Советы для растений из коллекции ----------
  const renderAdvice = () => {
    const ids = getCollection().map(i => i.id);
    // как на макете: советы для первых четырёх растений коллекции
    document.getElementById('advice').innerHTML = ids
      .slice(0, 4)
      .map(id => {
        const p = getPlant(id);
        return `
        <div class="swiper-slide">
          <article class="advice__card">
            <div class="advice__head">
              <img class="advice__img" src="${p.gallery[0].src}" alt="${p.name}" loading="lazy" />
              <h3 class="advice__name">${p.name}</h3>
            </div>
            <ul class="advice__tips">${p.tips.map(t => `<li>${t}</li>`).join('')}</ul>
            <div class="advice__schedule">
              <div class="advice__schedule-row"><span class="advice__schedule-key">Полив</span><span>каждые ${p.waterEvery} дн.</span></div>
              <div class="advice__schedule-row"><span class="advice__schedule-key">Подкормка</span><span>раз в ${p.feedEvery} дн.</span></div>
              <div class="advice__schedule-row"><span class="advice__schedule-key">Пересадка</span><span>${p.repotEvery}</span></div>
              <div class="advice__schedule-row"><span class="advice__schedule-key">Обрезка</span><span>${p.pruneInfo}</span></div>
            </div>
          </article>
        </div>`;
      })
      .join('');
  };

  // ---------- Уведомления ----------
  const renderNotifications = () => {
    const panel = document.querySelector('[data-notify-panel]');
    const badge = document.querySelector('[data-notify-count]');
    if (!panel) return;

    const items = [];
    [0, 1, 2].forEach(n => {
      tasksOn(addDays(today(), n)).forEach(task => {
        if (!isDone(task, addDays(today(), n)))
          items.push({ icon: taskTypes[task.type].icon, text: `${relativeDay(n)[0].toUpperCase()}${relativeDay(n).slice(1)}: ${taskTypes[task.type].verb.toLowerCase()} ${accusative[task.plant.id]}` });
      });
    });
    items.push({ icon: 'bell', text: 'Совет дня: протрите листья монстеры влажной тканью' });

    panel.innerHTML = `<h3 class="notify__title">Напоминания</h3>${items.slice(0, 5).map(i => `<div class="notify__item">${icon(i.icon, 'notify__icon')}<span>${i.text}</span></div>`).join('')}`;
    badge.textContent = Math.min(items.length - 1, 9) || '';
  };

  // ---------- Окно «Добавить растение» ----------
  const renderPicker = () => {
    const have = new Set(getCollection().map(i => i.id));
    document.getElementById('picker').innerHTML = plants
      .map(p => `
        <button type="button" class="picker__item ${have.has(p.id) ? 'picker__item--added' : ''}" data-add="${p.id}">
          <img class="picker__img" src="${p.gallery[0].src}" alt="" loading="lazy" />
          <span class="picker__name">${p.name}${have.has(p.id) ? ' ✓' : ''}</span>
        </button>`)
      .join('');
  };

  const renderAll = () => {
    renderSummary();
    renderCollection();
    renderCalendar();
    renderTasks();
    renderAdvice();
    renderNotifications();
    renderPicker();
    hydrateIcons();
    document.dispatchEvent(new CustomEvent('mox:account-rendered'));
  };

  // ---------- События ----------
  root.addEventListener('click', e => {
    const cell = e.target.closest('[data-date]');
    if (cell) {
      cal.selected = fromISO(cell.dataset.date);
      if (cal.view === 'month') cal.cursor = new Date(cal.selected);
      renderCalendar();
      renderTasks();
      document.dispatchEvent(new CustomEvent('mox:account-rendered'));
      document.getElementById('tasks-section').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      return;
    }

    const nav = e.target.closest('[data-cal]');
    if (nav) {
      const dir = nav.dataset.cal === 'next' ? 1 : -1;
      cal.cursor = cal.view === 'week' ? addDays(cal.cursor, 7 * dir) : new Date(cal.cursor.getFullYear(), cal.cursor.getMonth() + dir, 1);
      renderCalendar();
      return;
    }

    const view = e.target.closest('[data-view]');
    if (view) {
      cal.view = view.dataset.view;
      if (cal.selected) cal.cursor = new Date(cal.selected);
      renderCalendar();
      return;
    }

    const task = e.target.closest('[data-task]');
    if (task) {
      const done = getDone();
      const key = task.dataset.task;
      const current = key in done ? done[key] : diffDays(cal.selected, today()) < 0;
      storage.write('mox_tasks_done', { ...done, [key]: !current });
      renderTasks();
      renderNotifications();
      document.dispatchEvent(new CustomEvent('mox:account-rendered'));
    }
  });

  // удалить растение из коллекции
  root.addEventListener('click', e => {
    const btn = e.target.closest('[data-remove]');
    if (!btn) return;
    const plant = getPlant(btn.dataset.remove);
    storage.write('mox_collection', getCollection().filter(i => i.id !== btn.dataset.remove));
    showToast(`${plant.name} удалена из коллекции`);
    renderAll();
  });

  document.getElementById('logout-btn')?.addEventListener('click', () => {
    logout();
    location.href = '/login.html';
  });

  document.getElementById('picker').addEventListener('click', e => {
    const btn = e.target.closest('[data-add]');
    if (!btn) return;
    const id = btn.dataset.add;
    const list = getCollection();
    if (list.some(i => i.id === id)) return;
    storage.write('mox_collection', [...list, { id, added: toISO(today()), watered: toISO(today()), fed: toISO(today()), state: 'хорошее' }]);
    closeModal();
    showToast(`${getPlant(id).name} добавлена в вашу коллекцию`);
    renderAll();
  });

  // колокольчик
  document.addEventListener('click', e => {
    const toggle = e.target.closest('[data-notify-toggle]');
    const panel = document.querySelector('[data-notify-panel]');
    if (!panel) return;
    if (toggle) {
      const open = panel.classList.toggle('notify__panel--open');
      toggle.setAttribute('aria-expanded', String(open));
    } else if (!e.target.closest('[data-notify-panel]')) {
      panel.classList.remove('notify__panel--open');
    }
  });

  renderAll();
};
