import { getUsers, saveUsers, setUser } from './store.js';
import { showToast } from './toast.js';

// Демо-аккаунт для проверки: телефон +7 900 000-00-00, пароль mox2026
const DEMO = { name: 'Екатерина', phone: '79000000000', password: 'mox2026' };

const digits = value => value.replace(/\D/g, '').replace(/^8/, '7');

export const initLogin = () => {
  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  const title = document.getElementById('auth-title');
  const lead = document.getElementById('auth-lead');
  const switchText = document.getElementById('auth-switch');
  if (!loginForm) return;

  const setError = (form, field, text) => {
    form.querySelectorAll('.auth__input').forEach(i => i.classList.remove('auth__input--error'));
    form.elements[field]?.classList.add('auth__input--error');
    form.querySelector('.auth__error').textContent = text;
  };

  const clearErrors = form => {
    form.querySelectorAll('.auth__input').forEach(i => i.classList.remove('auth__input--error'));
    form.querySelector('.auth__error').textContent = '';
  };

  const showMode = mode => {
    const isLogin = mode === 'login';
    loginForm.hidden = !isLogin;
    registerForm.hidden = isLogin;
    title.textContent = isLogin ? 'Вход' : 'Регистрация';
    lead.textContent = isLogin ? 'Войди, чтобы видеть свою коллекцию и напоминания' : 'Создай аккаунт, чтобы вести коллекцию растений';
    // «Войти» под регистрацией переносит на страницу входа
    switchText.innerHTML = isLogin
      ? 'Нет аккаунта? <button type="button" class="auth__switch-btn" data-mode="register">Зарегистрироваться</button>'
      : 'Уже есть аккаунт? <a class="auth__switch-btn" href="/login.html">Войти</a>';
    clearErrors(loginForm);
    clearErrors(registerForm);
  };

  switchText.addEventListener('click', e => {
    const btn = e.target.closest('[data-mode]');
    if (btn) showMode(btn.dataset.mode);
  });

  const finish = user => {
    setUser({ name: user.name, phone: user.phone });
    showToast(`Добро пожаловать, ${user.name}!`);
    setTimeout(() => (location.href = '/account.html'), 700);
  };

  loginForm.addEventListener('submit', e => {
    e.preventDefault();
    const phone = digits(loginForm.elements.phone.value);
    const password = loginForm.elements.password.value;

    if (phone.length < 11) return setError(loginForm, 'phone', 'Введите номер телефона полностью');
    if (!password) return setError(loginForm, 'password', 'Введите пароль');

    const user = [DEMO, ...getUsers()].find(u => u.phone === phone);
    if (!user) return setError(loginForm, 'phone', 'Аккаунт с таким номером не найден. Зарегистрируйтесь');
    if (user.password !== password) return setError(loginForm, 'password', 'Неверный пароль');

    finish(user);
  });

  registerForm.addEventListener('submit', e => {
    e.preventDefault();
    const f = registerForm.elements;
    const name = f.name.value.trim();
    const phone = digits(f.phone.value);
    const email = f.email.value.trim();

    if (name.length < 2) return setError(registerForm, 'name', 'Введите имя');
    if (phone.length < 11) return setError(registerForm, 'phone', 'Введите номер телефона полностью');
    if (!email.includes('@') || !email.includes('.')) return setError(registerForm, 'email', 'Введите корректный email');
    if (f.password.value.length < 6) return setError(registerForm, 'password', 'Пароль — не короче 6 символов');
    if (f.password.value !== f.repeat.value) return setError(registerForm, 'repeat', 'Пароли не совпадают');
    if (!f.agree.checked) return setError(registerForm, 'agree', 'Нужно согласие на обработку данных');
    if ([DEMO, ...getUsers()].some(u => u.phone === phone)) return setError(registerForm, 'phone', 'Этот номер уже зарегистрирован');

    const user = { name, phone, email, password: f.password.value };
    saveUsers([...getUsers(), user]);
    finish(user);
  });

  // login.html — вход, login.html#register — регистрация
  showMode(location.hash === '#register' ? 'register' : 'login');
};
