import { plants } from '../../data/plants.js';
import { plantCard } from './cards.js';
import { syncButtons } from './cards.js';
import { initMobileSliders } from './sliders.js';
import { showToast } from './toast.js';

const questions = [
  {
    key: 'exp',
    text: 'Вопрос 1. Какой у тебя опыт ухода за растениями?',
    options: [['new', 'Я новичок, это моё первое растение'], ['some', 'Уже выращивал(а) несколько растений'], ['pro', 'Я опытный цветовод']],
  },
  {
    key: 'place',
    text: 'Вопрос 2. Где будет находиться растение?',
    options: [['living', 'Гостиная'], ['kitchen', 'Кухня'], ['bedroom', 'Спальня'], ['office', 'Рабочее место'], ['other', 'Другое помещение']],
  },
  {
    key: 'light',
    text: 'Вопрос 3. Сколько света в этом месте?',
    options: [
      ['low', 'Мало света: окна во двор или далеко от окна'],
      ['medium', 'Умеренно: светло, но солнце почти не попадает'],
      ['bright', 'Много яркого рассеянного света'],
      ['direct', 'Прямые солнечные лучи'],
    ],
  },
  {
    key: 'water',
    text: 'Вопрос 4. Как часто ты готов(а) ухаживать за растением?',
    options: [['rare', 'Редко: раз в 2–3 недели'], ['moderate', 'Примерно раз в неделю'], ['frequent', 'Часто: несколько раз в неделю']],
  },
  {
    key: 'pets',
    text: 'Вопрос 5. Есть ли у тебя дома питомцы?',
    options: [['yes', 'Да, кошка или собака'], ['no', 'Нет, питомцев нет']],
  },
];

const waterOrder = ['rare', 'moderate', 'frequent'];

// Чем больше баллов, тем лучше растение подходит под ответы
const score = (plant, a) => {
  let points = 0;

  if (a.exp === 'new') points += { easy: 3, medium: 0, hard: -4 }[plant.difficulty];
  if (a.exp === 'some') points += { easy: 2, medium: 2, hard: 0 }[plant.difficulty];
  if (a.exp === 'pro') points += { easy: 1, medium: 2, hard: 3 }[plant.difficulty];

  if (plant.places.includes(a.place)) points += 2;
  points += plant.light.includes(a.light) ? 3 : -3;

  const gap = Math.abs(waterOrder.indexOf(plant.water) - waterOrder.indexOf(a.water));
  points += gap === 0 ? 3 : gap === 1 ? 1 : -2;

  return points;
};

export const pickPlants = answers =>
  plants
    .filter(p => answers.pets !== 'yes' || p.pets) // с питомцами — только безопасные
    .map(p => ({ p, s: score(p, answers) }))
    .sort((x, y) => y.s - x.s)
    .slice(0, 4)
    .map(item => item.p);

export const initQuiz = () => {
  const box = document.getElementById('quiz');
  const results = document.getElementById('results');
  if (!box) return;

  const answers = {};
  let step = 0;

  const renderStep = () => {
    const q = questions[step];
    const last = step === questions.length - 1;

    box.innerHTML = `
      <p class="quiz__counter">${step + 1} из ${questions.length}</p>
      <h2 class="quiz__question">${q.text}</h2>
      <div class="quiz__options" role="radiogroup">
        ${q.options
          .map(([value, label]) => `<button type="button" class="quiz__option ${answers[q.key] === value ? 'quiz__option--selected' : ''}" role="radio" aria-checked="${answers[q.key] === value}" data-value="${value}">${label}</button>`)
          .join('')}
      </div>
      <div class="quiz__nav">
        ${step > 0 ? '<button type="button" class="quiz__btn" data-back>Назад</button>' : ''}
        <button type="button" class="quiz__btn quiz__btn--next" data-next>${last ? 'Завершить опрос' : 'Продолжить'}</button>
      </div>`;
  };

  const showResults = () => {
    const list = pickPlants(answers);
    box.hidden = true;
    results.hidden = false;
    results.innerHTML = `
      <div class="results__head">
        <h2 class="section__title" style="margin:0">Тебе подойдут эти растения</h2>
        <button type="button" class="button button--sage" data-restart>Пройти опрос заново</button>
      </div>
      <div class="swiper mobile-slider" data-mobile-swiper>
        <div class="swiper-wrapper results__grid">
          ${list.map(p => `<div class="swiper-slide">${plantCard(p)}</div>`).join('')}
        </div>
        <div class="swiper-pagination slider-dots"></div>
      </div>`;
    syncButtons();
    initMobileSliders(results);
    results.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  box.addEventListener('click', e => {
    const option = e.target.closest('[data-value]');
    if (option) {
      answers[questions[step].key] = option.dataset.value;
      box.querySelectorAll('.quiz__option').forEach(b => {
        const selected = b === option;
        b.classList.toggle('quiz__option--selected', selected);
        b.setAttribute('aria-checked', String(selected));
      });
      return;
    }

    if (e.target.closest('[data-back]')) {
      step -= 1;
      renderStep();
      return;
    }

    if (e.target.closest('[data-next]')) {
      if (!answers[questions[step].key]) {
        showToast('Выбери вариант ответа, чтобы продолжить');
        return;
      }
      if (step === questions.length - 1) showResults();
      else {
        step += 1;
        renderStep();
      }
    }
  });

  results.addEventListener('click', e => {
    if (!e.target.closest('[data-restart]')) return;
    Object.keys(answers).forEach(k => delete answers[k]);
    step = 0;
    results.hidden = true;
    results.innerHTML = '';
    box.hidden = false;
    renderStep();
    box.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  renderStep();
};
