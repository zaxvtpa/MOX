let timer;

// Небольшое всплывающее сообщение внизу экрана
export const showToast = message => {
  let toast = document.querySelector('.toast');

  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    document.body.append(toast);
  }

  toast.textContent = message;
  // перезапускаем анимацию, если сообщение уже показано
  toast.classList.remove('toast--visible');
  void toast.offsetWidth;
  toast.classList.add('toast--visible');

  clearTimeout(timer);
  timer = setTimeout(() => toast.classList.remove('toast--visible'), 2600);
};
