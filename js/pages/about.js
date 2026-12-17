/* NOVA Store — страница «О магазине» */
(function () {
  'use strict';

  const App = window.App;
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function init() {
    const form = document.getElementById('contactForm');
    if (!form) return;
    const el = form.elements;

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      ['name', 'email', 'text'].forEach((n) => App.setFieldError(el[n], ''));
      let valid = true;

      const name = el.name.value.trim();
      const email = el.email.value.trim();
      const text = el.text.value.trim();

      if (name.length < 2) { App.setFieldError(el.name, 'Укажите имя (минимум 2 символа)'); valid = false; }
      if (!EMAIL_RE.test(email)) { App.setFieldError(el.email, 'Проверьте формат email'); valid = false; }
      if (text.length < 10) { App.setFieldError(el.text, 'Опишите вопрос подробнее (минимум 10 символов)'); valid = false; }
      if (!valid) {
        const firstInvalid = form.querySelector('.field.is-invalid input, .field.is-invalid textarea');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const messages = App.DB.messages();
      messages.push({
        id: 'm' + Date.now().toString(36),
        name: name,
        email: email,
        text: text,
        createdAt: new Date().toISOString()
      });
      App.DB.saveMessages(messages);
      form.reset();
      App.toast('Сообщение отправлено — мы ответим на ' + email);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
