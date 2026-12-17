import { plants } from '../../data/plants.js';
import { getFavorites } from './store.js';
import { renderCards } from './cards.js';

export const initFavorites = () => {
  const grid = document.getElementById('favorites-grid');
  const empty = document.getElementById('favorites-empty');
  if (!grid) return;

  let shownIds = null; // null: при первой отрисовке пустое состояние показывается обязательно

  const render = () => {
    const ids = getFavorites();
    // карточки перерисовываем, только если список избранного поменялся
    if (shownIds !== null && ids.join() === shownIds) return;
    shownIds = ids.join();

    const list = ids.map(id => plants.find(p => p.id === id)).filter(Boolean);
    empty.hidden = list.length > 0;
    grid.hidden = list.length === 0;
    renderCards(grid, list);
  };

  document.addEventListener('mox:update', render);
  render();
};
