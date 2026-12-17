// Простое хранилище в localStorage: избранное, корзина, пользователь.
// После каждого изменения шлём событие 'mox:update', чтобы страница обновила кнопки и счётчики.

const read = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* приватный режим: просто не сохраняем */
  }
  document.dispatchEvent(new CustomEvent('mox:update'));
};

export const storage = { read, write };

// ===== Избранное =====
export const getFavorites = () => read('mox_favs', []);
export const isFavorite = id => getFavorites().includes(id);

export const toggleFavorite = id => {
  const favs = getFavorites();
  const next = favs.includes(id) ? favs.filter(f => f !== id) : [...favs, id];
  write('mox_favs', next);
  return next.includes(id);
};

// ===== Корзина: [{ id, qty }] =====
export const getCart = () => read('mox_cart', []);
export const isInCart = id => getCart().some(i => i.id === id);
export const cartCount = () => getCart().reduce((sum, i) => sum + i.qty, 0);

export const addToCart = id => {
  const cart = getCart();
  const item = cart.find(i => i.id === id);
  if (item) item.qty += 1;
  else cart.push({ id, qty: 1 });
  write('mox_cart', cart);
};

export const setQty = (id, qty) => {
  const cart = getCart();
  const next = qty <= 0 ? cart.filter(i => i.id !== id) : cart.map(i => (i.id === id ? { ...i, qty } : i));
  write('mox_cart', next);
};

export const clearCart = () => write('mox_cart', []);

// ===== Пользователь =====
export const getUser = () => read('mox_user', null);
export const setUser = user => write('mox_user', user);
export const logout = () => {
  localStorage.removeItem('mox_user');
  document.dispatchEvent(new CustomEvent('mox:update'));
};
export const getUsers = () => read('mox_users', []);
export const saveUsers = users => write('mox_users', users);

// ===== Заказы =====
export const getOrders = () => read('mox_orders', []);
export const saveOrder = order => write('mox_orders', [order, ...getOrders()]);
