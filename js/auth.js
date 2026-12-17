/* ============================================================
   NOVA Store — авторизация, модальные окна, уведомления
   ============================================================ */
(function (global) {
  'use strict';

  const App = global.App;
  const { icon } = global.ShopIcons;

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  let confirmResolve = null;

  /* ---------- уведомления ---------- */
  function toast(message, type) {
    const wrap = document.getElementById('toasts');
    if (!wrap) return;
    const el = document.createElement('div');
    el.className = 'toast toast--' + (type || 'success');
    el.innerHTML = icon(type === 'error' ? 'info' : 'check', 18) + '<span>' + message + '</span>';
    wrap.appendChild(el);
    requestAnimationFrame(() => el.classList.add('is-show'));
    setTimeout(() => {
      el.classList.remove('is-show');
      setTimeout(() => el.remove(), 300);
    }, 2800);
  }

  /* ---------- блокировка прокрутки ---------- */
  function syncLock() {
    const open = document.querySelector('.modal.is-open, .drawer.is-open, .filters.is-open');
    document.body.classList.toggle('is-locked', !!open);
  }

  /* ---------- модальное окно авторизации ---------- */
  function authModalHtml() {
    return `
      <div class="modal__backdrop" data-auth-close></div>
      <div class="modal__dialog modal__dialog--auth" role="dialog" aria-modal="true" aria-labelledby="authTitle">
        <button class="modal__close" type="button" data-auth-close aria-label="Закрыть">${icon('close', 22)}</button>
        <div class="auth">
          <div class="auth__tabs" role="tablist">
            <button class="auth__tab is-active" type="button" role="tab" data-auth-tab="login">Вход</button>
            <button class="auth__tab" type="button" role="tab" data-auth-tab="register">Регистрация</button>
          </div>
          <section class="auth__pane" data-auth-pane="login">
            <h2 id="authTitle">Рады видеть снова</h2>
            <p class="auth__lead">Войдите, чтобы отслеживать заказы, хранить избранное и оформлять покупки быстрее.</p>
            <form id="loginForm" novalidate>
              <label class="field">
                <span>Email</span>
                <input type="email" name="email" placeholder="you@example.com" autocomplete="email">
                <small class="field__error"></small>
              </label>
              <label class="field">
                <span>Пароль</span>
                <input type="password" name="password" placeholder="Введите пароль" autocomplete="current-password">
                <small class="field__error"></small>
              </label>
              <button class="btn btn--accent btn--lg btn--block" type="submit">Войти в аккаунт</button>
              <p class="form-error" data-form-error hidden></p>
            </form>
            <div class="auth__demo">
              <p>Демо-доступ для проверки:</p>
              <div class="auth__demo-btns">
                <button type="button" data-demo="user@nova.ru|user123">${icon('user', 16)} Покупатель</button>
                <button type="button" data-demo="admin@nova.ru|admin123">${icon('shield', 16)} Администратор</button>
              </div>
            </div>
          </section>
          <section class="auth__pane" data-auth-pane="register" hidden>
            <h2>Создайте аккаунт</h2>
            <p class="auth__lead">Регистрация занимает меньше минуты — и заказы всегда под рукой.</p>
            <form id="registerForm" novalidate>
              <label class="field">
                <span>Имя и фамилия</span>
                <input name="name" placeholder="Иван Петров" autocomplete="name">
                <small class="field__error"></small>
              </label>
              <div class="field-row">
                <label class="field">
                  <span>Email</span>
                  <input type="email" name="email" placeholder="you@example.com" autocomplete="email">
                  <small class="field__error"></small>
                </label>
                <label class="field">
                  <span>Телефон</span>
                  <input type="tel" name="phone" placeholder="+7 (900) 000-00-00" autocomplete="tel">
                  <small class="field__error"></small>
                </label>
              </div>
              <div class="field-row">
                <label class="field">
                  <span>Пароль</span>
                  <input type="password" name="password" placeholder="Минимум 6 символов" autocomplete="new-password">
                  <small class="field__error"></small>
                </label>
                <label class="field">
                  <span>Повторите пароль</span>
                  <input type="password" name="password2" placeholder="Ещё раз" autocomplete="new-password">
                  <small class="field__error"></small>
                </label>
              </div>
              <label class="check">
                <input type="checkbox" name="agree">
                <span>Согласен с условиями обслуживания и политикой конфиденциальности</span>
              </label>
              <small class="field__error" data-agree-error></small>
              <button class="btn btn--accent btn--lg btn--block" type="submit">Зарегистрироваться</button>
              <p class="form-error" data-form-error hidden></p>
            </form>
          </section>
        </div>
      </div>`;
  }

  function ensureAuthModal() {
    const modal = document.getElementById('authModal');
    if (modal && !modal.innerHTML.trim()) modal.innerHTML = authModalHtml();
    return modal;
  }

  function setAuthTab(tab) {
    const modal = ensureAuthModal();
    if (!modal) return;
    modal.querySelectorAll('[data-auth-tab]').forEach((btn) => {
      const active = btn.dataset.authTab === tab;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    modal.querySelectorAll('[data-auth-pane]').forEach((pane) => {
      pane.hidden = pane.dataset.authPane !== tab;
    });
    const first = modal.querySelector('[data-auth-pane="' + tab + '"] input');
    if (first) setTimeout(() => first.focus(), 80);
  }

  function openAuth(tab) {
    const modal = ensureAuthModal();
    if (!modal) return;
    closeDrawer();
    modal.hidden = false;
    modal.classList.add('is-open');
    setAuthTab(tab || 'login');
    syncLock();
  }

  function closeAuth() {
    const modal = document.getElementById('authModal');
    if (!modal) return;
    modal.classList.remove('is-open');
    setTimeout(() => { modal.hidden = true; }, 200);
    syncLock();
  }

  /* ---------- меню на телефоне ---------- */
  function openDrawer() {
    const drawer = document.getElementById('drawer');
    const backdrop = document.getElementById('drawerBackdrop');
    if (!drawer) return;
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    if (backdrop) backdrop.hidden = false;
    syncLock();
  }

  function closeDrawer() {
    const drawer = document.getElementById('drawer');
    const backdrop = document.getElementById('drawerBackdrop');
    if (!drawer) return;
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    if (backdrop) setTimeout(() => { backdrop.hidden = true; }, 250);
    syncLock();
  }

  /* ---------- подтверждение ---------- */
  function confirmDialog(options) {
    const modal = document.getElementById('confirmModal');
    if (!modal) return Promise.resolve(false);
    modal.innerHTML = `
      <div class="modal__backdrop" data-confirm-close></div>
      <div class="modal__dialog modal__dialog--sm" role="dialog" aria-modal="true">
        <div class="confirm">
          <span class="confirm__icon ${options.danger ? 'is-danger' : ''}">${icon(options.icon || 'trash', 26)}</span>
          <h2>${options.title || 'Подтвердите действие'}</h2>
          <p>${options.text || ''}</p>
          <div class="confirm__actions">
            <button class="btn btn--ghost" type="button" data-confirm-close>${options.cancelText || 'Отмена'}</button>
            <button class="btn ${options.danger ? 'btn--danger' : 'btn--accent'}" type="button" id="confirmOk">${options.okText || 'Подтвердить'}</button>
          </div>
        </div>
      </div>`;
    modal.hidden = false;
    modal.classList.add('is-open');
    syncLock();

    return new Promise((resolve) => {
      confirmResolve = resolve;
      const ok = modal.querySelector('#confirmOk');
      if (ok) ok.focus();
    });
  }

  function closeConfirm(result) {
    const modal = document.getElementById('confirmModal');
    if (!modal) return;
    modal.classList.remove('is-open');
    setTimeout(() => { modal.hidden = true; }, 200);
    syncLock();
    if (confirmResolve) {
      const resolve = confirmResolve;
      confirmResolve = null;
      resolve(result);
    }
  }

  /* ---------- ошибки форм ---------- */
  function setFieldError(input, message) {
    const field = input.closest('.field');
    if (!field) return;
    field.classList.toggle('is-invalid', !!message);
    const error = field.querySelector('.field__error');
    if (error) error.textContent = message || '';
  }

  function setFormError(form, message) {
    const el = form.querySelector('[data-form-error]');
    if (!el) return;
    el.textContent = message || '';
    el.hidden = !message;
  }

  function onAuthSuccess(user, isRegister) {
    closeAuth();
    App.renderAll();
    toast((isRegister ? 'Аккаунт создан. ' : '') + 'Добро пожаловать, ' + user.name.split(' ')[0] + '!');
    App.emit('auth', { user: user });
    if (user.role === 'admin' && !/admin\.html$/.test(location.pathname)) {
      setTimeout(() => { location.href = 'admin.html'; }, 500);
    }
  }

  function handleLogin(form) {
    const el = form.elements;
    const email = el.email;
    const password = el.password;
    setFieldError(email, '');
    setFieldError(password, '');
    setFormError(form, '');
    let valid = true;
    if (!email.value.trim()) { setFieldError(email, 'Введите email'); valid = false; }
    else if (!EMAIL_RE.test(email.value.trim())) { setFieldError(email, 'Похоже, в email ошибка'); valid = false; }
    if (!password.value) { setFieldError(password, 'Введите пароль'); valid = false; }
    if (!valid) return;

    const result = App.DB.login(email.value, password.value);
    if (!result.ok) {
      setFormError(form, result.error);
      return;
    }
    form.reset();
    onAuthSuccess(result.user, false);
  }

  function handleRegister(form) {
    const el = form.elements;
    const fields = ['name', 'email', 'phone', 'password', 'password2'];
    fields.forEach((name) => setFieldError(el[name], ''));
    setFormError(form, '');
    const agreeError = form.querySelector('[data-agree-error]');
    if (agreeError) agreeError.textContent = '';

    let valid = true;
    const name = el.name.value.trim();
    const email = el.email.value.trim();
    const phone = el.phone.value.trim();
    const password = el.password.value;
    const password2 = el.password2.value;

    if (name.length < 2) { setFieldError(el.name, 'Укажите имя и фамилию'); valid = false; }
    if (!email) { setFieldError(el.email, 'Введите email'); valid = false; }
    else if (!EMAIL_RE.test(email)) { setFieldError(el.email, 'Проверьте формат email'); valid = false; }
    if (phone && phone.replace(/\D/g, '').length < 10) {
      setFieldError(el.phone, 'Проверьте номер телефона');
      valid = false;
    }
    if (password.length < 6) { setFieldError(el.password, 'Минимум 6 символов'); valid = false; }
    if (password2 !== password) { setFieldError(el.password2, 'Пароли не совпадают'); valid = false; }
    if (el.agree && !el.agree.checked) {
      if (agreeError) agreeError.textContent = 'Подтвердите согласие с условиями';
      valid = false;
    }
    if (!valid) {
      const firstInvalid = form.querySelector('.field.is-invalid input');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const result = App.DB.register({ name: name, email: email, phone: phone, password: password });
    if (!result.ok) {
      setFieldError(el.email, result.error);
      return;
    }
    form.reset();
    onAuthSuccess(result.user, true);
  }

  function loginAsDemo(value) {
    const parts = String(value).split('|');
    const result = App.DB.login(parts[0], parts[1]);
    if (result.ok) onAuthSuccess(result.user, false);
  }

  /* ---------- события ---------- */
  function bindEvents() {
    document.addEventListener('click', (event) => {
      const authTab = event.target.closest('[data-auth-tab]');
      if (authTab) {
        event.preventDefault();
        openAuth(authTab.dataset.authTab);
        return;
      }
      const authClose = event.target.closest('[data-auth-close]');
      if (authClose) { closeAuth(); return; }

      const demo = event.target.closest('[data-demo]');
      if (demo) { loginAsDemo(demo.dataset.demo); return; }

      if (event.target.closest('#confirmOk')) { closeConfirm(true); return; }
      if (event.target.closest('[data-confirm-close]')) { closeConfirm(false); return; }

      if (event.target.closest('#burgerBtn')) { openDrawer(); return; }
      if (event.target.closest('#drawerClose') || event.target.closest('#drawerBackdrop')) { closeDrawer(); return; }

      const logout = event.target.closest('[data-logout]');
      if (logout) {
        App.DB.logout();
        App.renderAll();
        toast('Вы вышли из аккаунта', 'info');
        App.emit('auth', { user: null });
        if (/account\.html|admin\.html/.test(location.pathname)) location.href = 'index.html';
        return;
      }

      const userBtn = event.target.closest('#userBtn, #mUserBtn');
      if (userBtn) {
        const user = App.DB.currentUser();
        if (!user) openAuth('login');
        else location.href = user.role === 'admin' ? 'admin.html' : 'account.html';
      }
    });

    document.addEventListener('submit', (event) => {
      const form = event.target;
      if (form.id === 'loginForm') {
        event.preventDefault();
        handleLogin(form);
      } else if (form.id === 'registerForm') {
        event.preventDefault();
        handleRegister(form);
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      closeAuth();
      closeDrawer();
      if (document.getElementById('confirmModal') && document.getElementById('confirmModal').classList.contains('is-open')) {
        closeConfirm(false);
      }
      const filters = document.getElementById('filters');
      if (filters && filters.classList.contains('is-open')) {
        filters.classList.remove('is-open');
        const backdrop = document.getElementById('filtersBackdrop');
        if (backdrop) backdrop.hidden = true;
        syncLock();
      }
    });
  }

  bindEvents();

  global.App = Object.assign(global.App, {
    toast: toast,
    openAuth: openAuth,
    closeAuth: closeAuth,
    openDrawer: openDrawer,
    closeDrawer: closeDrawer,
    confirm: confirmDialog,
    syncLock: syncLock,
    setFieldError: setFieldError,
    setFormError: setFormError
  });
})(window);
