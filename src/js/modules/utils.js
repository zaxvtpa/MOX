export const formatPrice = value => `${value.toLocaleString('ru-RU').replace(/\u00a0/g, ' ')}₽`;

// ===== Даты =====
export const startOfDay = date => new Date(date.getFullYear(), date.getMonth(), date.getDate());
export const today = () => startOfDay(new Date());
export const addDays = (date, n) => {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return startOfDay(d);
};
export const diffDays = (a, b) => Math.round((startOfDay(a) - startOfDay(b)) / 86400000);
export const toISO = date => {
  const d = startOfDay(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
export const fromISO = iso => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
};
export const formatShort = date =>
  `${String(date.getDate()).padStart(2, '0')}.${String(date.getMonth() + 1).padStart(2, '0')}.${String(date.getFullYear()).slice(2)}`;

export const months = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
export const monthsGenitive = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];

// «сегодня», «завтра», «через 3 дня», «через неделю»
export const relativeDay = n => {
  if (n <= 0) return 'сегодня';
  if (n === 1) return 'завтра';
  if (n === 7) return 'через неделю';
  const last = n % 10;
  const word = last === 1 && n % 100 !== 11 ? 'день' : last >= 2 && last <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 'дня' : 'дней';
  return `через ${n} ${word}`;
};

// безопасная вставка пользовательского текста в HTML
export const escapeHTML = str =>
  String(str).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
