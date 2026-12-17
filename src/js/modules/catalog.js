import { plants } from '../../data/plants.js';
import { renderCards } from './cards.js';
import { closeModal } from './modal.js';

const PAGE_SIZE = 4; // на мобилке показываем по 4 растения, остальные открываются стрелкой
const mobile = window.matchMedia('(max-width: 1099px)');

// «ё» и регистр не должны мешать поиску
const normalize = str => str.toLowerCase().replaceAll('ё', 'е').trim();

export const initCatalog = () => {
  const grid = document.getElementById('catalog-grid');
  const searchForm = document.getElementById('search-form');
  const searchInput = document.getElementById('search-input');
  const filtersForm = document.getElementById('filters-form');
  const count = document.getElementById('catalog-count');
  const empty = document.getElementById('catalog-empty');
  const more = document.getElementById('catalog-more');
  const moreBtn = document.getElementById('catalog-more-btn');
  if (!grid) return;

  let shown = PAGE_SIZE;

  const getFilters = () => {
    const data = new FormData(filtersForm);
    const pick = name => data.getAll(name);
    const from = parseInt(data.get('from'), 10);
    const to = parseInt(data.get('to'), 10);
    return {
      light: pick('light'),
      difficulty: pick('difficulty'),
      size: pick('size'),
      water: pick('water'),
      pets: pick('pets'),
      from: Number.isNaN(from) ? null : from,
      to: Number.isNaN(to) ? null : to,
    };
  };

  const matches = (p, query, f) => {
    if (query && !normalize(p.name).includes(query) && !normalize(p.latin).includes(query)) return false;
    if (f.light.length && !f.light.some(l => p.light.includes(l))) return false;
    if (f.difficulty.length && !f.difficulty.includes(p.difficulty)) return false;
    if (f.size.length && !f.size.includes(p.size)) return false;
    if (f.water.length && !f.water.includes(p.water)) return false;
    if (f.pets.length && !f.pets.includes(p.pets ? 'safe' : 'toxic')) return false;
    if (f.from !== null && p.price < f.from) return false;
    if (f.to !== null && p.price > f.to) return false;
    return true;
  };

  const render = () => {
    const query = normalize(searchInput.value);
    const filters = getFilters();
    const list = plants.filter(p => matches(p, query, filters));
    const visible = mobile.matches ? list.slice(0, shown) : list;

    renderCards(grid, visible);
    count.textContent = list.length === plants.length ? `Всего растений: ${list.length}` : `Найдено: ${list.length}`;
    empty.hidden = list.length > 0;
    more.hidden = !(mobile.matches && list.length > shown);
  };

  // любое изменение поиска или фильтров начинает показ с первых 4 растений
  const apply = () => {
    shown = PAGE_SIZE;
    render();
  };

  searchForm.addEventListener('submit', e => {
    e.preventDefault();
    apply();
  });
  searchInput.addEventListener('input', apply);
  filtersForm.addEventListener('change', apply);
  filtersForm.addEventListener('input', e => e.target.name === 'from' || e.target.name === 'to' ? apply() : null);

  filtersForm.addEventListener('submit', e => {
    e.preventDefault();
    closeModal();
  });

  document.getElementById('filters-reset').addEventListener('click', () => {
    filtersForm.reset();
    apply();
  });

  moreBtn.addEventListener('click', () => {
    shown += PAGE_SIZE;
    render();
  });

  mobile.addEventListener('change', apply);
  render();
};
