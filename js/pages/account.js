/* NOVA Store — личный кабинет покупателя */
(function () {
  'use strict';

  const App = window.App;
  const { icon } = window.ShopIcons;
  const D = window.ShopData;
  const esc = App.escapeHtml;
  const $ = (id) => document.getElementById(id);
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const TABS = ['profile', 'orders', 'favorites', 'security'];

  let activeTab = 'profile';

  function currentUser() {
    return App.DB.currentUser();
  }

  function userOrders(user) {
    return App.DB.orders()
      .filter((o) => o.userId === user.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  function favProducts() {
    const favs = App.DB.favorites();
    return App.DB.products().filter((p) => favs.indexOf(p.id) >= 0);
  }

  /* ---------- экран входа ---------- */
  function renderGate() {
    $('accountRoot').innerHTML = `
      <div class="gate">
        <span class="gate__icon">${icon('lock', 32)}</span>
        <h1>Личный кабинет</h1>
        <p>Войдите в аккаунт, чтобы отслеживать заказы, редактировать профиль и хранить избранные товары. Ещё нет аккаунта? Зарегистрируйтесь за минуту.</p>
        <div class="gate__actions">
          <button class="btn btn--accent btn--lg" type="button" data-auth-tab="login">Войти</button>
          <button class="btn btn--ghost btn--lg" type="button" data-auth-tab="register">Регистрация</button>
        </div>
        <div class="gate__demo">
          Демо-доступ покупателя: <b>user@nova.ru</b> / <b>user123</b><br>
          Администратор: <b>admin@nova.ru</b> / <b>admin123</b>
        </div>
      </div>`;
  }

  /* ---------- карточка заказа ---------- */
  function orderCard(order) {
    const items = order.items.map((it) => `
      <div class="order-item">
        <span class="order-item__media" style="--c1:${it.colors[0]};--c2:${it.colors[1]}">${App.mediaFor(it, 22)}</span>
        <span class="order-item__title">${esc(it.title)}<small>${it.qty} шт. × ${App.formatPrice(it.price)}</small></span>
        <span class="order-item__price">${App.formatPrice(it.price * it.qty)}</span>
      </div>`).join('');
    const extras = [D.PAYMENT_LABELS[order.payment] || '', D.DELIVERY_LABELS[order.deliveryMethod] || ''].filter(Boolean).join(' · ');
    return `
      <article class="order-card">
        <div class="order-card__head">
          <div class="order-card__id">
            <b>Заказ ${esc(order.id)}</b>
            <small>${App.formatDateTime(order.createdAt)}</small>
          </div>
          <span class="status ${App.statusClass(order.status)}">${esc(order.status)}</span>
        </div>
        <div class="order-items">${items}</div>
        <div class="order-card__address">${icon('map-pin', 14)} ${esc(order.customer.address || '')}</div>
        <div class="order-card__foot">
          <span>${esc(extras)}${order.discount ? ' · скидка ' + App.formatPrice(order.discount) : ''}${order.delivery ? ' · доставка ' + App.formatPrice(order.delivery) : ''}</span>
          <span>Итого: <b>${App.formatPrice(order.total)}</b></span>
        </div>
      </article>`;
  }

  /* ---------- содержимое вкладок ---------- */
  function tabProfile(user) {
    const orders = userOrders(user);
    const favs = favProducts();
    return `
      <div class="stat-mini-grid">
        <div class="stat-mini"><b>${orders.length}</b><span>${App.plural(orders.length, ['заказ', 'заказа', 'заказов'])} оформлено</span></div>
        <div class="stat-mini"><b>${favs.length}</b><span>${App.plural(favs.length, ['товар', 'товара', 'товаров'])} в избранном</span></div>
        <div class="stat-mini"><b>${esc(App.formatDate(user.createdAt))}</b><span>с нами с</span></div>
      </div>
      <div class="panel">
        <div class="panel__head">
          <h2>Личные данные</h2>
          <p>Обновите информацию о себе</p>
        </div>
        <form class="panel__form" id="profileForm" novalidate>
          <label class="field">
            <span>Имя и фамилия</span>
            <input name="name" value="${esc(user.name)}" autocomplete="name">
            <small class="field__error"></small>
          </label>
          <div class="field-row">
            <label class="field">
              <span>Email</span>
              <input name="email" type="email" value="${esc(user.email)}" autocomplete="email">
              <small class="field__error"></small>
            </label>
            <label class="field">
              <span>Телефон</span>
              <input name="phone" type="tel" value="${esc(user.phone || '')}" placeholder="+7 (900) 000-00-00" autocomplete="tel">
              <small class="field__error"></small>
            </label>
          </div>
          <button class="btn btn--accent" type="submit">${icon('check', 18)} Сохранить изменения</button>
        </form>
      </div>
      ${user.role === 'admin' ? `
        <div class="panel">
          <div class="panel__head">
            <h2>Панель администратора</h2>
            <p>Управление товарами, заказами и пользователями</p>
          </div>
          <a class="btn btn--dark" href="admin.html">${icon('shield', 18)} Перейти в админ-панель</a>
        </div>` : ''}`;
  }

  function tabOrders(user) {
    const orders = userOrders(user);
    return `
      <div class="panel">
        <div class="panel__head">
          <h2>Мои заказы</h2>
          <p>${orders.length ? orders.length + ' ' + App.plural(orders.length, ['заказ', 'заказа', 'заказов']) : 'История покупок'}</p>
        </div>
        ${orders.length === 0 ? `
          <div class="empty" style="border:0;padding:20px 0">
            <span class="empty__icon">${icon('package', 30)}</span>
            <h3>Заказов пока нет</h3>
            <p>Оформите первый заказ — и он появится здесь вместе со статусом доставки.</p>
            <a class="btn btn--accent" href="catalog.html">Перейти в каталог</a>
          </div>` : orders.map(orderCard).join('')}
      </div>`;
  }

  function tabFavorites() {
    const list = favProducts();
    return `
      <div class="panel">
        <div class="panel__head">
          <h2>Избранное</h2>
          <p>${list.length ? list.length + ' ' + App.plural(list.length, ['товар', 'товара', 'товаров']) : 'Сохраняйте понравившиеся товары'}</p>
        </div>
        ${list.length === 0 ? `
          <div class="empty" style="border:0;padding:20px 0">
            <span class="empty__icon">${icon('heart', 30)}</span>
            <h3>В избранном пока пусто</h3>
            <p>Нажимайте на сердечко в карточке товара, чтобы вернуться к нему позже.</p>
            <a class="btn btn--accent" href="catalog.html">Перейти в каталог</a>
          </div>` : `<div class="product-grid">${list.map((p) => App.productCard(p)).join('')}</div>`}
      </div>`;
  }

  function tabSecurity() {
    return `
      <div class="panel">
        <div class="panel__head">
          <h2>Безопасность</h2>
          <p>Смена пароля от аккаунта</p>
        </div>
        <form class="panel__form" id="passwordForm" novalidate>
          <label class="field">
            <span>Текущий пароль</span>
            <input type="password" name="current" autocomplete="current-password" placeholder="Введите текущий пароль">
            <small class="field__error"></small>
          </label>
          <div class="field-row">
            <label class="field">
              <span>Новый пароль</span>
              <input type="password" name="next" autocomplete="new-password" placeholder="Минимум 6 символов">
              <small class="field__error"></small>
            </label>
            <label class="field">
              <span>Повторите новый пароль</span>
              <input type="password" name="next2" autocomplete="new-password" placeholder="Ещё раз">
              <small class="field__error"></small>
            </label>
          </div>
          <button class="btn btn--accent" type="submit">${icon('shield', 18)} Изменить пароль</button>
        </form>
      </div>`;
  }

  function renderTabContent() {
    const user = currentUser();
    if (!user) return;
    const host = $('accContent');
    if (!host) return;
    if (activeTab === 'orders') host.innerHTML = tabOrders(user);
    else if (activeTab === 'favorites') host.innerHTML = tabFavorites();
    else if (activeTab === 'security') host.innerHTML = tabSecurity();
    else host.innerHTML = tabProfile(user);
    App.updateCounts();
  }

  function updateTabButtons() {
    document.querySelectorAll('[data-acc-tab]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.accTab === activeTab);
    });
  }

  function renderCabinet(user) {
    const orders = userOrders(user);
    const favs = favProducts();
    $('accountRoot').innerHTML = `
      <div class="cabinet">
        <aside class="cabinet__side">
          <div class="cabinet__profile">
            <span class="avatar">${esc(App.initials(user.name))}</span>
            <div class="cabinet__profile-text">
              <b>${esc(user.name)}</b>
              <small>${esc(user.email)}</small>
            </div>
          </div>
          <nav class="cabinet__nav" aria-label="Разделы кабинета">
            <button type="button" data-acc-tab="profile" class="${activeTab === 'profile' ? 'is-active' : ''}">${icon('user', 18)} Профиль</button>
            <button type="button" data-acc-tab="orders" class="${activeTab === 'orders' ? 'is-active' : ''}">${icon('package', 18)} Мои заказы <span class="badge-count">${orders.length}</span></button>
            <button type="button" data-acc-tab="favorites" class="${activeTab === 'favorites' ? 'is-active' : ''}">${icon('heart', 18)} Избранное <span class="badge-count" id="accFavCount">${favs.length}</span></button>
            <button type="button" data-acc-tab="security" class="${activeTab === 'security' ? 'is-active' : ''}">${icon('shield', 18)} Безопасность</button>
            <button type="button" class="cabinet__logout" data-logout>${icon('logout', 18)} Выйти</button>
          </nav>
        </aside>
        <div class="cabinet__content" id="accContent"></div>
      </div>`;
    renderTabContent();
  }

  function render() {
    const user = currentUser();
    if (!user) {
      renderGate();
      return;
    }
    renderCabinet(user);
  }

  /* ---------- обработчики ---------- */
  function bind() {
    $('accountRoot').addEventListener('click', (event) => {
      const tabBtn = event.target.closest('[data-acc-tab]');
      if (tabBtn) {
        activeTab = tabBtn.dataset.accTab;
        if (TABS.indexOf(activeTab) < 0) activeTab = 'profile';
        updateTabButtons();
        renderTabContent();
        try { history.replaceState(null, '', '#' + activeTab); } catch (e) { /* file:// */ }
      }
    });

    $('accountRoot').addEventListener('submit', (event) => {
      const form = event.target;
      if (form.id === 'profileForm') {
        event.preventDefault();
        saveProfile(form);
      } else if (form.id === 'passwordForm') {
        event.preventDefault();
        savePassword(form);
      }
    });

    window.addEventListener('nova:fav', () => {
      const user = currentUser();
      if (!user) return;
      const badge = $('accFavCount');
      if (badge) badge.textContent = favProducts().length;
      if (activeTab === 'favorites') renderTabContent();
    });

    window.addEventListener('nova:auth', () => {
      if (currentUser()) location.reload();
    });
  }

  function saveProfile(form) {
    const user = currentUser();
    if (!user) return;
    const el = form.elements;
    ['name', 'email', 'phone'].forEach((n) => App.setFieldError(el[n], ''));
    let valid = true;

    const name = el.name.value.trim();
    const email = el.email.value.trim();
    const phone = el.phone.value.trim();

    if (name.length < 2) { App.setFieldError(el.name, 'Укажите имя и фамилию'); valid = false; }
    if (!EMAIL_RE.test(email)) { App.setFieldError(el.email, 'Проверьте формат email'); valid = false; }
    else if (App.DB.users().some((u) => u.id !== user.id && u.email.toLowerCase() === email.toLowerCase())) {
      App.setFieldError(el.email, 'Этот email уже занят другим аккаунтом');
      valid = false;
    }
    if (phone && phone.replace(/\D/g, '').length < 10) { App.setFieldError(el.phone, 'Проверьте номер телефона'); valid = false; }
    if (!valid) {
      const firstInvalid = form.querySelector('.field.is-invalid input');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const updated = Object.assign({}, user, { name: name, email: email, phone: phone });
    App.DB.saveUser(updated);
    App.renderAll();
    render();
    App.toast('Профиль обновлён');
  }

  function savePassword(form) {
    const user = currentUser();
    if (!user) return;
    const el = form.elements;
    ['current', 'next', 'next2'].forEach((n) => App.setFieldError(el[n], ''));
    let valid = true;

    const current = el.current.value;
    const next = el.next.value;
    const next2 = el.next2.value;

    if (current !== user.password) { App.setFieldError(el.current, 'Неверный текущий пароль'); valid = false; }
    if (next.length < 6) { App.setFieldError(el.next, 'Минимум 6 символов'); valid = false; }
    if (next2 !== next) { App.setFieldError(el.next2, 'Пароли не совпадают'); valid = false; }
    if (!valid) return;

    App.DB.saveUser(Object.assign({}, user, { password: next }));
    form.reset();
    App.toast('Пароль успешно изменён');
  }

  function init() {
    const hash = location.hash.replace('#', '');
    if (TABS.indexOf(hash) >= 0) activeTab = hash;
    bind();
    render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
