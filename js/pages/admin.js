/* NOVA Store — панель администратора */
(function () {
  'use strict';

  const App = window.App;
  const { icon } = window.ShopIcons;
  const D = window.ShopData;
  const esc = App.escapeHtml;
  const $ = (id) => document.getElementById(id);

  const TABS = [
    { id: 'dashboard', label: 'Обзор', icon: 'chart' },
    { id: 'products', label: 'Товары', icon: 'box' },
    { id: 'orders', label: 'Заказы', icon: 'package' },
    { id: 'users', label: 'Пользователи', icon: 'users' },
    { id: 'messages', label: 'Сообщения', icon: 'message' }
  ];
  const TAB_IDS = TABS.map((t) => t.id);
  const ICON_CHOICES = [
    ['phone', 'Смартфон'], ['laptop', 'Ноутбук'], ['headphones', 'Наушники накладные'],
    ['earbuds', 'Наушники TWS'], ['watch', 'Часы'], ['band', 'Браслет'],
    ['speaker', 'Колонка'], ['powerbank', 'Powerbank'], ['pad', 'Зарядная станция'],
    ['plug', 'Кабель / зарядка'], ['case', 'Чехол'], ['mouse', 'Мышь']
  ];
  const BADGE_CHOICES = ['', 'Хит', 'Новинка', '−10%', '−15%', '−20%', '−25%'];

  let activeTab = 'dashboard';
  let orderFilter = 'all';
  let productQuery = '';

  function currentUser() {
    return App.DB.currentUser();
  }

  function customerOf(order) {
    const user = order.userId ? App.DB.userById(order.userId) : null;
    return {
      name: (user && user.name) || order.customer.name || 'Гость',
      email: (user && user.email) || order.customer.email || '',
      phone: order.customer.phone || ''
    };
  }

  function allOrders() {
    return App.DB.orders().slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  /* ---------- экраны доступа ---------- */
  function renderGate() {
    $('adminRoot').innerHTML = `
      <div class="gate">
        <span class="gate__icon">${icon('shield', 32)}</span>
        <h1>Панель администратора</h1>
        <p>Раздел доступен только администратору магазина. Войдите с правами администратора, чтобы управлять товарами, заказами, пользователями и сообщениями.</p>
        <div class="gate__actions">
          <button class="btn btn--accent btn--lg" type="button" data-auth-tab="login">Войти как администратор</button>
        </div>
        <div class="gate__demo">Демо-доступ администратора: <b>admin@nova.ru</b> / <b>admin123</b></div>
      </div>`;
  }

  function renderDenied(user) {
    $('adminRoot').innerHTML = `
      <div class="gate">
        <span class="gate__icon is-warn">${icon('lock', 32)}</span>
        <h1>Доступ ограничен</h1>
        <p>Вы вошли как <b>${esc(user.name)}</b> (${esc(user.email)}). Этот аккаунт не имеет прав администратора. Выйдите и войдите под учётной записью администратора.</p>
        <div class="gate__actions">
          <button class="btn btn--accent btn--lg" type="button" id="reloginAdmin">Войти как администратор</button>
          <a class="btn btn--ghost btn--lg" href="account.html">В личный кабинет</a>
        </div>
        <div class="gate__demo">Демо-доступ администратора: <b>admin@nova.ru</b> / <b>admin123</b></div>
      </div>`;
  }

  /* ---------- оболочка ---------- */
  function tabBadge(tabId) {
    const orders = App.DB.orders();
    const products = App.DB.products();
    const users = App.DB.users();
    const messages = App.DB.messages();
    let count = 0;
    if (tabId === 'orders') count = orders.filter((o) => o.status === 'Новый').length;
    else if (tabId === 'products') count = products.length;
    else if (tabId === 'users') count = users.length;
    else if (tabId === 'messages') count = messages.length;
    if (!count) return '';
    return `<span class="badge-count">${count}</span>`;
  }

  function renderShell(user) {
    $('adminRoot').innerHTML = `
      <div class="cabinet">
        <aside class="cabinet__side">
          <div class="cabinet__profile">
            <span class="avatar">${esc(App.initials(user.name))}</span>
            <div class="cabinet__profile-text">
              <b>${esc(user.name)}</b>
              <small>Администратор · ${esc(user.email)}</small>
            </div>
          </div>
          <nav class="cabinet__nav" aria-label="Разделы админ-панели">
            ${TABS.map((t) => `
              <button type="button" data-admin-tab="${t.id}" class="${activeTab === t.id ? 'is-active' : ''}">
                ${icon(t.icon, 18)} ${t.label} ${tabBadge(t.id)}
              </button>`).join('')}
            <a class="cabinet__nav-link" href="account.html">${icon('user', 18)} Мой профиль</a>
            <button type="button" class="cabinet__logout" data-logout>${icon('logout', 18)} Выйти</button>
          </nav>
        </aside>
        <div class="cabinet__content" id="adminContent"></div>
      </div>`;
    renderActiveTab();
  }

  /* ---------- обзор ---------- */
  function orderMiniCard(order) {
    const c = customerOf(order);
    const items = order.items.map((it) => `
      <div class="order-item">
        <span class="order-item__media" style="--c1:${it.colors[0]};--c2:${it.colors[1]}">${App.mediaFor(it, 22)}</span>
        <span class="order-item__title">${esc(it.title)}<small>${it.qty} шт. × ${App.formatPrice(it.price)}</small></span>
        <span class="order-item__price">${App.formatPrice(it.price * it.qty)}</span>
      </div>`).join('');
    return `
      <article class="order-card">
        <div class="order-card__head">
          <div class="order-card__id">
            <b>Заказ ${esc(order.id)}</b>
            <small>${App.formatDateTime(order.createdAt)} · ${esc(c.name)}</small>
          </div>
          <span class="status ${App.statusClass(order.status)}">${esc(order.status)}</span>
        </div>
        <div class="order-items">${items}</div>
        <div class="order-card__foot">
          <span>${esc(D.PAYMENT_LABELS[order.payment] || '')} · ${esc(c.email)}</span>
          <span>Итого: <b>${App.formatPrice(order.total)}</b></span>
        </div>
      </article>`;
  }

  function renderDashboard() {
    const orders = allOrders();
    const products = App.DB.products();
    const users = App.DB.users();
    const revenue = orders.filter((o) => o.status !== 'Отменён').reduce((s, o) => s + o.total, 0);
    const newCount = orders.filter((o) => o.status === 'Новый').length;
    const lowStock = products.filter((p) => p.stock <= 8).length;
    const admins = users.filter((u) => u.role === 'admin').length;

    const statusCounts = D.ORDER_STATUSES.map((status) => ({
      status: status,
      count: orders.filter((o) => o.status === status).length
    }));
    const maxStatus = Math.max(1, ...statusCounts.map((s) => s.count));

    const sold = {};
    orders.filter((o) => o.status !== 'Отменён').forEach((o) => {
      o.items.forEach((it) => {
        sold[it.title] = (sold[it.title] || 0) + it.price * it.qty;
      });
    });
    const top = Object.keys(sold).map((title) => ({ title: title, sum: sold[title] }))
      .sort((a, b) => b.sum - a.sum).slice(0, 5);

    const recent = orders.slice(0, 5);
    const recentTable = recent.length === 0
      ? '<p class="cell-muted">Заказов пока нет.</p>'
      : `<table class="data-table">
          <thead><tr><th>Заказ</th><th>Покупатель</th><th>Сумма</th><th>Статус</th></tr></thead>
          <tbody>${recent.map((o) => {
            const c = customerOf(o);
            return `<tr>
              <td><b>${esc(o.id)}</b><br><span class="cell-muted">${App.formatDateTime(o.createdAt)}</span></td>
              <td>${esc(c.name)}<br><span class="cell-muted">${esc(c.email)}</span></td>
              <td><b>${App.formatPrice(o.total)}</b></td>
              <td><span class="status ${App.statusClass(o.status)}">${esc(o.status)}</span></td>
            </tr>`;
          }).join('')}</tbody>
        </table>`;

    const bars = statusCounts.map((s) => `
      <div class="status-bar">
        <div class="status-bar__top"><span>${s.status}</span><span>${s.count} шт.</span></div>
        <div class="status-bar__track"><div class="status-bar__fill ${App.statusClass(s.status)}" style="width:${Math.round(s.count / maxStatus * 100)}%"></div></div>
      </div>`).join('');

    const topList = top.length === 0
      ? '<p class="cell-muted">Пока нет проданных товаров.</p>'
      : `<div class="top-list">${top.map((t, i) => `
          <div class="top-list__item">
            <span class="top-list__num">${i + 1}</span>
            <b>${esc(t.title)}</b>
            <span>${App.formatPrice(t.sum)}</span>
          </div>`).join('')}</div>`;

    $('adminContent').innerHTML = `
      <div class="stats-grid">
        <div class="stat-card is-green">
          <span class="stat-card__icon">${icon('chart', 20)}</span>
          <small>Выручка</small>
          <b>${App.formatPrice(revenue)}</b>
          <span class="trend">без учёта отменённых заказов</span>
        </div>
        <div class="stat-card is-blue">
          <span class="stat-card__icon">${icon('package', 20)}</span>
          <small>Заказы</small>
          <b>${orders.length}</b>
          <span class="trend">${newCount} ${App.plural(newCount, ['новый', 'новых', 'новых'])}</span>
        </div>
        <div class="stat-card">
          <span class="stat-card__icon">${icon('box', 20)}</span>
          <small>Товары</small>
          <b>${products.length}</b>
          <span class="trend">${lowStock} с низким остатком</span>
        </div>
        <div class="stat-card is-amber">
          <span class="stat-card__icon">${icon('users', 20)}</span>
          <small>Пользователи</small>
          <b>${users.length}</b>
          <span class="trend">${admins} ${App.plural(admins, ['администратор', 'администратора', 'администраторов'])}</span>
        </div>
      </div>

      <div class="dash-grid">
        <div class="panel">
          <div class="panel__head">
            <h2>Последние заказы</h2>
            <button class="btn btn--ghost btn--sm" type="button" data-admin-tab="orders">Все заказы ${icon('arrow-right', 15)}</button>
          </div>
          <div class="desktop-only">${recentTable}</div>
          <div class="mobile-only">${recent.length === 0 ? '<p class="cell-muted">Заказов пока нет.</p>' : recent.map(orderMiniCard).join('')}</div>
        </div>
        <div>
          <div class="panel">
            <div class="panel__head"><h2>Статусы заказов</h2></div>
            <div class="status-bars">${bars}</div>
          </div>
          <div class="panel">
            <div class="panel__head"><h2>Популярные товары</h2></div>
            ${topList}
          </div>
        </div>
      </div>`;
  }

  /* ---------- заказы ---------- */
  function orderAdminCard(order) {
    const c = customerOf(order);
    const items = order.items.map((it) => `
      <div class="order-item">
        <span class="order-item__media" style="--c1:${it.colors[0]};--c2:${it.colors[1]}">${App.mediaFor(it, 22)}</span>
        <span class="order-item__title">${esc(it.title)}<small>${it.qty} шт. × ${App.formatPrice(it.price)}</small></span>
        <span class="order-item__price">${App.formatPrice(it.price * it.qty)}</span>
      </div>`).join('');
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
        <div class="order-card__address">${icon('user', 14)} ${esc(c.name)} · ${esc(c.phone)} · ${esc(c.email)}</div>
        <div class="order-card__address">${icon('map-pin', 14)} ${esc(order.customer.address || '')}</div>
        <div class="order-card__foot">
          <span>Итого: <b>${App.formatPrice(order.total)}</b></span>
          <select class="admin-order-select" data-order-status="${esc(order.id)}" aria-label="Статус заказа ${esc(order.id)}">
            ${D.ORDER_STATUSES.map((st) => `<option value="${st}" ${st === order.status ? 'selected' : ''}>${st}</option>`).join('')}
          </select>
        </div>
      </article>`;
  }

  function renderOrders() {
    const orders = allOrders();
    const counts = {};
    counts.all = orders.length;
    D.ORDER_STATUSES.forEach((st) => { counts[st] = orders.filter((o) => o.status === st).length; });
    if (orderFilter !== 'all' && D.ORDER_STATUSES.indexOf(orderFilter) < 0) orderFilter = 'all';
    const filtered = orderFilter === 'all' ? orders : orders.filter((o) => o.status === orderFilter);

    const chips = [{ key: 'all', label: 'Все' }].concat(D.ORDER_STATUSES.map((st) => ({ key: st, label: st })))
      .map((c) => `<button type="button" class="chip-tab ${orderFilter === c.key ? 'is-active' : ''}" data-order-filter="${esc(c.key)}">${esc(c.label)} (${counts[c.key] || 0})</button>`).join('');

    const rows = filtered.map((o) => {
      const c = customerOf(o);
      const qty = o.items.reduce((s, i) => s + i.qty, 0);
      const summary = esc(o.items[0].title) + (o.items.length > 1 ? ` + ещё ${o.items.length - 1}` : '') + ` <span class="cell-muted">· ${qty} шт.</span>`;
      return `<tr>
        <td><b>${esc(o.id)}</b><br><span class="cell-muted">${App.formatDateTime(o.createdAt)}</span></td>
        <td>${esc(c.name)}<br><span class="cell-muted">${esc(c.email)}</span></td>
        <td>${summary}</td>
        <td><b>${App.formatPrice(o.total)}</b></td>
        <td>
          <select class="status-select" data-order-status="${esc(o.id)}" aria-label="Статус заказа ${esc(o.id)}">
            ${D.ORDER_STATUSES.map((st) => `<option value="${st}" ${st === o.status ? 'selected' : ''}>${st}</option>`).join('')}
          </select>
        </td>
      </tr>`;
    }).join('');

    const empty = `<div class="empty" style="border:0"><span class="empty__icon">${icon('package', 30)}</span><h3>Заказов нет</h3><p>В этой категории пока нет заказов.</p></div>`;

    $('adminContent').innerHTML = `
      <div class="panel">
        <div class="panel__head">
          <h2>Заказы</h2>
          <p>Всего ${orders.length} · новых ${counts['Новый'] || 0}</p>
        </div>
        <div class="chip-tabs">${chips}</div>
        <div class="mobile-only">
          ${filtered.length === 0 ? empty : filtered.map(orderAdminCard).join('')}
        </div>
        <div class="desktop-only">
          ${filtered.length === 0 ? empty : `<table class="data-table">
            <thead><tr><th>Заказ</th><th>Покупатель</th><th>Состав</th><th>Сумма</th><th>Статус</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>`}
        </div>
      </div>`;
  }

  /* ---------- пользователи ---------- */
  function csvEscape(value) {
    const s = String(value == null ? '' : value).replace(/"/g, '""');
    return '"' + s + '"';
  }

  function downloadBlob(content, filename, type) {
    const blob = new Blob([content], { type: type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function exportClientsOrders() {
    const users = App.DB.users().slice().sort((a, b) => String(a.name||'').localeCompare(String(b.name||''), 'ru'));
    const orders = App.DB.orders();
    const byUser = {};
    orders.forEach((o) => {
      const key = o.userId || '__guest__';
      if (!byUser[key]) byUser[key] = [];
      byUser[key].push(o);
    });

    const header = [
      'Клиент', 'Email', 'Телефон', 'Роль', 'Дата регистрации', 'Кол-во заказов',
      'Номер заказа', 'Дата заказа', 'Статус заказа', 'Состав заказа', 'Сумма заказа (₽)'
    ];

    const rows = [];
    users.forEach((u) => {
      const list = (byUser[u.id] || []).slice().sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
      if (!list.length) {
        rows.push([
          u.name || '', u.email || '', u.phone || '', u.role === 'admin' ? 'Администратор' : 'Покупатель',
          App.formatDate(u.createdAt), 0, '', '', '', '', ''
        ]);
        return;
      }
      list.forEach((o) => {
        const items = (o.items || []).map((it) => (it.title || 'Товар') + ' × ' + (it.qty || 1)).join('; ');
        rows.push([
          u.name || '', u.email || '', u.phone || '', u.role === 'admin' ? 'Администратор' : 'Покупатель',
          App.formatDate(u.createdAt), list.length,
          o.id || '', App.formatDateTime(o.createdAt), o.status || '', items, o.total || 0
        ]);
      });
    });

    (byUser['__guest__'] || []).forEach((o) => {
      const c = customerOf(o);
      const items = (o.items || []).map((it) => (it.title || 'Товар') + ' × ' + (it.qty || 1)).join('; ');
      rows.push([
        c.name || 'Гость', c.email || '', c.phone || '', 'Гость', '', '',
        o.id || '', App.formatDateTime(o.createdAt), o.status || '', items, o.total || 0
      ]);
    });

    const csv = '\uFEFF' + [header].concat(rows).map((r) => r.map(csvEscape).join(';')).join('\r\n');
    const date = new Date().toISOString().slice(0,10);
    downloadBlob(csv, 'nova-clients-orders-' + date + '.csv', 'text/csv;charset=utf-8;');
    App.toast('Экспорт готов: CSV-файл скачан', 'success');
  }

  function renderUsers() {
    const users = App.DB.users().slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const orders = App.DB.orders();
    const orderCount = (id) => orders.filter((o) => o.userId === id).length;

    const cards = users.map((u) => {
      const count = orderCount(u.id);
      return `
        <div class="admin-card">
          <span class="admin-card__media is-avatar">${esc(App.initials(u.name))}</span>
          <div class="admin-card__body">
            <b>${esc(u.name)} <span class="role-badge ${u.role === 'admin' ? '' : 'is-user'}">${u.role === 'admin' ? 'Администратор' : 'Покупатель'}</span></b>
            <small>${esc(u.email)}</small><br>
            <small>${esc(u.phone || 'Телефон не указан')}</small><br>
            <small>${count} ${App.plural(count, ['заказ', 'заказа', 'заказов'])} · с ${App.formatDate(u.createdAt)}</small>
          </div>
        </div>`;
    }).join('');

    const rows = users.map((u) => {
      const count = orderCount(u.id);
      return `<tr>
        <td>
          <div class="cell-user">
            <span class="avatar">${esc(App.initials(u.name))}</span>
            <span><b>${esc(u.name)}</b><small>${esc(u.email)}</small></span>
          </div>
        </td>
        <td>${esc(u.phone || '—')}</td>
        <td><span class="role-badge ${u.role === 'admin' ? '' : 'is-user'}">${u.role === 'admin' ? 'Администратор' : 'Покупатель'}</span></td>
        <td>${App.formatDate(u.createdAt)}</td>
        <td>${count} ${App.plural(count, ['заказ', 'заказа', 'заказов'])}</td>
      </tr>`;
    }).join('');

    $('adminContent').innerHTML = `
      <div class="panel">
        <div class="panel__head">
          <div>
            <h2>Пользователи</h2>
            <p>${users.length} ${App.plural(users.length, ['зарегистрированный аккаунт', 'зарегистрированных аккаунта', 'зарегистрированных аккаунтов'])}</p>
          </div>
          <button class="btn btn--ghost" type="button" id="exportClientsBtn">${icon('download', 18)} Экспорт клиентов и заказов (CSV)</button>
        </div>
        <div class="mobile-only">${cards}</div>
        <div class="desktop-only">
          <table class="data-table">
            <thead><tr><th>Пользователь</th><th>Телефон</th><th>Роль</th><th>Регистрация</th><th>Заказы</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </div>`;
  }

  /* ---------- сообщения ---------- */
  function renderMessages() {
    const list = App.DB.messages().slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    $('adminContent').innerHTML = `
      <div class="panel">
        <div class="panel__head">
          <h2>Сообщения</h2>
          <p>${list.length ? list.length + ' ' + App.plural(list.length, ['обращение', 'обращения', 'обращений']) + ' из формы обратной связи' : 'Обращения из формы обратной связи'}</p>
        </div>
        ${list.length === 0 ? `
          <div class="empty" style="border:0;padding:24px 0">
            <span class="empty__icon">${icon('message', 30)}</span>
            <h3>Сообщений пока нет</h3>
            <p>Когда покупатели напишут через форму на странице «О магазине», обращения появятся здесь.</p>
          </div>` : list.map((m) => `
            <div class="msg-card">
              <div class="msg-card__head">
                <b>${esc(m.name)}</b>
                <small>${App.formatDateTime(m.createdAt)}</small>
              </div>
              <div class="msg-card__email">${esc(m.email)}</div>
              <div class="msg-card__text">${esc(m.text)}</div>
            </div>`).join('')}
      </div>`;
  }

  function refreshBadges() {
    TABS.forEach((t) => {
      const btn = document.querySelector('[data-admin-tab="' + t.id + '"].cabinet__nav button, .cabinet__nav [data-admin-tab="' + t.id + '"]');
      if (!btn) return;
      const old = btn.querySelector('.badge-count');
      if (old) old.remove();
      const fresh = tabBadge(t.id);
      if (fresh) btn.insertAdjacentHTML('beforeend', ' ' + fresh);
    });
  }

  /* ---------- переключение вкладок ---------- */
  function renderActiveTab() {
    if (!$('adminContent')) return;
    if (activeTab === 'products') renderProducts();
    else if (activeTab === 'orders') renderOrders();
    else if (activeTab === 'users') renderUsers();
    else if (activeTab === 'messages') renderMessages();
    else renderDashboard();
    refreshBadges();
    App.updateCounts();
  }

  function setTab(tab) {
    activeTab = TAB_IDS.indexOf(tab) >= 0 ? tab : 'dashboard';
    document.querySelectorAll('.cabinet__nav [data-admin-tab]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.adminTab === activeTab);
    });
    renderActiveTab();
    try { history.replaceState(null, '', '#' + activeTab); } catch (e) { /* file:// */ }
  }

  /* ---------- товары ---------- */
  function renderProducts() {
    const products = App.DB.products().slice()
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const q = productQuery.trim().toLowerCase();
    const list = q
      ? products.filter((p) => (p.title + ' ' + p.category).toLowerCase().indexOf(q) >= 0)
      : products;

    const cards = list.map((p) => `
      <div class="admin-card">
        <span class="admin-card__media" style="--c1:${p.colors[0]};--c2:${p.colors[1]}">${App.mediaFor(p, 28)}</span>
        <div class="admin-card__body">
          <b>${esc(p.title)}</b>
          <small>${esc(p.category)} · остаток ${p.stock} шт.${p.badge ? ' · ' + esc(p.badge) : ''}</small>
          <div class="admin-card__price" style="margin-top:4px">${App.formatPrice(p.price)} ${p.oldPrice ? `<s style="color:#9aa0b8;font-weight:500;font-size:12px">${App.formatPrice(p.oldPrice)}</s>` : ''}</div>
          <div class="admin-card__actions">
            <button class="tbl-btn" type="button" data-edit-product="${p.id}" aria-label="Редактировать ${esc(p.title)}">${icon('edit', 17)}</button>
            <button class="tbl-btn is-danger" type="button" data-delete-product="${p.id}" aria-label="Удалить ${esc(p.title)}">${icon('trash', 17)}</button>
          </div>
        </div>
      </div>`).join('');

    const rows = list.map((p) => `
      <tr>
        <td>
          <div class="cell-product">
            <span class="cell-product__media" style="--c1:${p.colors[0]};--c2:${p.colors[1]}">${App.mediaFor(p, 22)}</span>
            <span>
              <b>${esc(p.title)}</b>
              <small>${esc(p.short.length > 54 ? p.short.slice(0, 54) + '…' : p.short)}</small>
            </span>
          </div>
        </td>
        <td>${esc(p.category)}</td>
        <td><b>${App.formatPrice(p.price)}</b>${p.oldPrice ? `<br><span class="cell-muted"><s>${App.formatPrice(p.oldPrice)}</s></span>` : ''}</td>
        <td>${p.stock} шт.</td>
        <td>${p.badge ? `<span class="role-badge ${p.badge === 'Хит' ? '' : 'is-user'}">${esc(p.badge)}</span>` : '<span class="cell-muted">—</span>'}</td>
        <td>
          <div class="table-actions">
            <button class="tbl-btn" type="button" data-edit-product="${p.id}" aria-label="Редактировать ${esc(p.title)}">${icon('edit', 17)}</button>
            <button class="tbl-btn is-danger" type="button" data-delete-product="${p.id}" aria-label="Удалить ${esc(p.title)}">${icon('trash', 17)}</button>
          </div>
        </td>
      </tr>`).join('');

    const count = products.length;
    $('adminContent').innerHTML = `
      <div class="panel">
        <div class="panel__head">
          <div>
            <h2>Товары</h2>
            <p>${count} ${App.plural(count, ['товар', 'товара', 'товаров'])} в каталоге</p>
          </div>
          <button class="btn btn--accent" type="button" id="addProductBtn">${icon('plus', 18)} Добавить товар</button>
        </div>
        <div class="admin-toolbar">
          <form class="search admin-search" id="adminProductSearch" role="search">
            ${icon('search', 18, 'search__icon')}
            <input class="search__input" type="search" id="adminProductSearchInput" placeholder="Поиск по названию или категории" value="${esc(productQuery)}" aria-label="Поиск товаров" autocomplete="off">
          </form>
        </div>
        ${list.length === 0 ? `
          <div class="empty" style="border:0">
            <span class="empty__icon">${icon('box', 30)}</span>
            <h3>${count === 0 ? 'Каталог пуст' : 'Ничего не найдено'}</h3>
            <p>${count === 0 ? 'Добавьте первый товар, чтобы он появился в магазине.' : 'Попробуйте изменить поисковый запрос.'}</p>
          </div>` : `
          <div class="mobile-only">${cards}</div>
          <div class="desktop-only">
            <table class="data-table">
              <thead><tr><th>Товар</th><th>Категория</th><th>Цена</th><th>Остаток</th><th>Бейдж</th><th></th></tr></thead>
              <tbody>${rows}</tbody>
            </table>
          </div>`}
      </div>`;
  }

  /* ---------- модальная форма товара ---------- */
  const formState = { colors: null, editingId: null };

  function ensureProductModal() {
    let modal = $('productModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.className = 'modal';
      modal.id = 'productModal';
      modal.hidden = true;
      document.body.appendChild(modal);
    }
    return modal;
  }

  function productFormHtml(p) {
    const isEdit = !!p;
    const colors = formState.colors;
    return `
      <div class="modal__backdrop" data-pm-close></div>
      <div class="modal__dialog modal__dialog--wide" role="dialog" aria-modal="true" aria-labelledby="pmTitle">
        <button class="modal__close" type="button" data-pm-close aria-label="Закрыть">${icon('close', 22)}</button>
        <h2 id="pmTitle" style="font-size:22px;font-weight:800;letter-spacing:-.02em;margin-bottom:4px">${isEdit ? 'Редактировать товар' : 'Новый товар'}</h2>
        <p style="font-size:13.5px;color:var(--muted);margin-bottom:18px">${isEdit ? 'Измените данные и сохраните — товар обновится в каталоге.' : 'Заполните карточку — товар сразу появится в каталоге.'}</p>
        <form class="product-form" id="productForm" novalidate>
          <label class="field">
            <span>Название товара</span>
            <input name="title" value="${esc(p ? p.title : '')}" placeholder="Например, Apple iPhone 15 Pro">
            <small class="field__error"></small>
          </label>
          <div class="field-row">
            <label class="field">
              <span>Категория</span>
              <select name="category">${D.CATEGORY_LIST.map((c) => `<option ${p && p.category === c ? 'selected' : ''}>${c}</option>`).join('')}</select>
            </label>
            <label class="field">
              <span>Бейдж</span>
              <select name="badge">${BADGE_CHOICES.map((b) => `<option value="${b}" ${((p && p.badge) || '') === b ? 'selected' : ''}>${b || 'Без бейджа'}</option>`).join('')}</select>
            </label>
          </div>
          <div class="field-row">
            <label class="field">
              <span>Цена, ₽</span>
              <input name="price" type="number" min="0" step="1" value="${p ? p.price : ''}" placeholder="0">
              <small class="field__error"></small>
            </label>
            <label class="field">
              <span>Старая цена, ₽ (необязательно)</span>
              <input name="oldPrice" type="number" min="0" step="1" value="${p && p.oldPrice ? p.oldPrice : ''}" placeholder="Для показа скидки">
              <small class="field__error"></small>
            </label>
          </div>
          <div class="field-row">
            <label class="field">
              <span>Остаток, шт.</span>
              <input name="stock" type="number" min="0" step="1" value="${p ? p.stock : 10}">
              <small class="field__error"></small>
            </label>
            <label class="field">
              <span>Рейтинг (0–5)</span>
              <input name="rating" type="number" min="0" max="5" step="0.1" value="${p ? p.rating : 4.5}">
              <small class="field__error"></small>
            </label>
          </div>
          <div class="field-row">
            <label class="field">
              <span>Иконка товара</span>
              <select name="icon">${ICON_CHOICES.map(([key, label]) => `<option value="${key}" ${(p ? p.icon : 'phone') === key ? 'selected' : ''}>${label}</option>`).join('')}</select>
            </label>
            <div class="field">
              <span>Новинка</span>
              <label class="check" style="height:48px;margin:0;padding:0 14px;border:1.5px solid var(--line);border-radius:13px;align-items:center">
                <input type="checkbox" name="isNew" ${p && p.isNew ? 'checked' : ''}>
                <span>Отметить как новинку</span>
              </label>
            </div>
          </div>
          <div class="field">
            <span>Цветовая схема</span>
            <div class="color-picker" id="pmColors">
              ${D.PALETTE.map((pal, i) => `<button type="button" class="color-dot ${colors[0] === pal.colors[0] && colors[1] === pal.colors[1] ? 'is-active' : ''}" style="--c1:${pal.colors[0]};--c2:${pal.colors[1]}" data-color-index="${i}" aria-label="${esc(pal.name)}" title="${esc(pal.name)}"></button>`).join('')}
            </div>
          </div>
          <label class="field">
            <span>Краткое описание (для карточки)</span>
            <textarea name="short" rows="2" placeholder="Одно предложение о главных преимуществах">${esc(p ? p.short : '')}</textarea>
            <small class="field__error"></small>
          </label>
          <label class="field">
            <span>Полное описание</span>
            <textarea name="description" rows="3" placeholder="Расскажите о товаре подробнее">${esc(p ? p.description : '')}</textarea>
          </label>
          <label class="field">
            <span>Характеристики</span>
            <textarea name="specs" rows="4" placeholder="Экран: 6,1″ OLED&#10;Память: 256 ГБ">${esc(p ? p.specs.map((r) => r[0] + ': ' + r[1]).join('\n') : '')}</textarea>
          </label>
          <p class="product-form__hint">Каждая характеристика — с новой строки в формате «Название: значение».</p>
          <div class="form-actions">
            <button class="btn btn--accent" type="submit">${icon('check', 18)} ${isEdit ? 'Сохранить изменения' : 'Добавить товар'}</button>
            <button class="btn btn--ghost" type="button" data-pm-close>Отмена</button>
          </div>
        </form>
      </div>`;
  }

  function openProductModal(product) {
    formState.editingId = product ? product.id : null;
    formState.colors = product ? product.colors.slice() : D.PALETTE[0].colors.slice();
    const modal = ensureProductModal();
    modal.innerHTML = productFormHtml(product);
    modal.hidden = false;
    modal.classList.add('is-open');
    App.syncLock();
    const first = modal.querySelector('[name="title"]');
    if (first) setTimeout(() => first.focus(), 120);
  }

  function closeProductModal() {
    const modal = $('productModal');
    if (!modal) return;
    modal.classList.remove('is-open');
    setTimeout(() => { modal.hidden = true; }, 200);
    App.syncLock();
  }

  /* ---------- сохранение и удаление товара ---------- */
  function todayIso() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  function saveProduct(form) {
    const el = form.elements;
    const editing = formState.editingId ? App.DB.product(formState.editingId) : null;
    const title = el.title.value.trim();
    const category = el.category.value;
    const badge = el.badge.value || null;
    const price = Number(el.price.value);
    const oldRaw = el.oldPrice.value.trim();
    const oldPrice = oldRaw === '' ? null : Number(oldRaw);
    const stockRaw = el.stock.value.trim();
    const stock = stockRaw === '' ? 0 : Number(stockRaw);
    const ratingRaw = el.rating.value.trim();
    const rating = ratingRaw === '' ? 4.5 : Number(ratingRaw);
    const iconKey = el.icon.value;
    const isNew = !!el.isNew.checked;
    const short = el.short.value.trim();
    const description = el.description.value.trim() || short;
    const specs = el.specs.value.split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const m = line.split(/[:—]/);
        const key = (m.shift() || '').trim();
        const val = m.join(':').trim();
        return key && val ? [key, val] : null;
      })
      .filter(Boolean);

    ['title', 'price', 'oldPrice', 'stock', 'rating', 'short'].forEach((n) => App.setFieldError(el[n], ''));
    let valid = true;
    if (title.length < 2) { App.setFieldError(el.title, 'Введите название товара (минимум 2 символа)'); valid = false; }
    if (!el.price.value.trim() || isNaN(price) || price <= 0) { App.setFieldError(el.price, 'Укажите цену больше нуля'); valid = false; }
    if (oldRaw !== '' && (isNaN(oldPrice) || oldPrice <= 0)) { App.setFieldError(el.oldPrice, 'Некорректная старая цена'); valid = false; }
    else if (oldPrice !== null && !isNaN(price) && oldPrice <= price) { App.setFieldError(el.oldPrice, 'Старая цена должна быть больше текущей'); valid = false; }
    if (stockRaw === '' || isNaN(stock) || stock < 0) { App.setFieldError(el.stock, 'Остаток не может быть отрицательным'); valid = false; }
    if (ratingRaw !== '' && (isNaN(rating) || rating < 0 || rating > 5)) { App.setFieldError(el.rating, 'Рейтинг от 0 до 5'); valid = false; }
    if (short.length < 10) { App.setFieldError(el.short, 'Краткое описание — минимум 10 символов'); valid = false; }
    if (!valid) {
      const firstError = form.querySelector('.field.is-invalid input, .field.is-invalid textarea, .field.is-invalid select');
      if (firstError) firstError.focus();
      return;
    }

    const data = {
      title: title,
      category: category,
      price: Math.round(price),
      oldPrice: oldPrice === null ? null : Math.round(oldPrice),
      badge: badge,
      rating: ratingRaw === '' ? 4.5 : Math.round(rating * 10) / 10,
      stock: Math.round(stock),
      icon: iconKey,
      isNew: isNew,
      colors: formState.colors.slice(),
      short: short,
      description: description,
      specs: specs
    };

    const products = App.DB.products();
    if (editing) {
      const index = products.findIndex((p) => p.id === editing.id);
      if (index >= 0) products[index] = Object.assign({}, editing, data);
      App.DB.saveProducts(products);
      App.toast('Товар обновлён');
    } else {
      products.unshift(Object.assign({
        id: 'p' + Date.now().toString(36),
        reviews: 0,
        createdAt: todayIso()
      }, data));
      App.DB.saveProducts(products);
      App.toast('Товар добавлен в каталог');
    }
    closeProductModal();
    renderActiveTab();
  }

  function deleteProduct(id) {
    const product = App.DB.product(id);
    if (!product) return;
    App.confirm({
      title: 'Удалить товар?',
      text: '«' + product.title + '» будет удалён из каталога, корзины и избранного. Это действие нельзя отменить.',
      okText: 'Удалить',
      danger: true,
      icon: 'trash'
    }).then((ok) => {
      if (!ok) return;
      App.DB.saveProducts(App.DB.products().filter((p) => p.id !== id));
      App.DB.saveCart(App.DB.cart().filter((i) => i.id !== id));
      App.DB.saveFavorites(App.DB.favorites().filter((f) => f !== id));
      App.emit('cart');
      App.emit('fav');
      App.toast('Товар удалён');
      renderActiveTab();
    });
  }

  /* ---------- обработчики ---------- */
  function bind() {
    const root = $('adminRoot');
    if (!root) return;

    root.addEventListener('click', (event) => {
      if (event.target.closest('#reloginAdmin')) {
        App.DB.logout();
        App.renderAll();
        App.openAuth('login');
        return;
      }
      const tabBtn = event.target.closest('[data-admin-tab]');
      if (tabBtn) {
        setTab(tabBtn.dataset.adminTab);
        return;
      }
      const filterBtn = event.target.closest('[data-order-filter]');
      if (filterBtn) {
        orderFilter = filterBtn.dataset.orderFilter;
        renderActiveTab();
        return;
      }
      if (event.target.closest('#addProductBtn')) {
        openProductModal(null);
        return;
      }
      const editBtn = event.target.closest('[data-edit-product]');
      if (editBtn) {
        openProductModal(App.DB.product(editBtn.dataset.editProduct));
        return;
      }
      const delBtn = event.target.closest('[data-delete-product]');
      if (delBtn) {
        deleteProduct(delBtn.dataset.deleteProduct);
      }
    });

    root.addEventListener('change', (event) => {
      const select = event.target.closest('[data-order-status]');
      if (!select) return;
      const id = select.dataset.orderStatus;
      App.DB.updateOrderStatus(id, select.value);
      App.toast('Статус заказа ' + id + ': ' + select.value);
      renderActiveTab();
    });

    root.addEventListener('input', (event) => {
      if (event.target.id !== 'adminProductSearchInput') return;
      productQuery = event.target.value;
      renderProducts();
      const input = $('adminProductSearchInput');
      if (input) {
        input.focus();
        const len = input.value.length;
        try { input.setSelectionRange(len, len); } catch (e) { /* type=search */ }
      }
    });

    document.addEventListener('click', (event) => {
      if (event.target.closest('[data-pm-close]')) {
        closeProductModal();
        return;
      }
      const exportBtn = event.target.closest('#exportClientsBtn');
      if (exportBtn) {
        exportClientsOrders();
        return;
      }
      const colorBtn = event.target.closest('[data-color-index]');
      if (colorBtn && $('productModal')) {
        const index = Number(colorBtn.dataset.colorIndex);
        const palette = D.PALETTE[index];
        if (!palette) return;
        formState.colors = palette.colors.slice();
        colorBtn.parentElement.querySelectorAll('[data-color-index]').forEach((b) => {
          b.classList.toggle('is-active', b === colorBtn);
        });
      }
    });

    document.addEventListener('submit', (event) => {
      if (event.target.id === 'adminProductSearch') {
        event.preventDefault();
      } else if (event.target.id === 'productForm') {
        event.preventDefault();
        saveProduct(event.target);
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      const modal = $('productModal');
      if (modal && !modal.hidden && modal.classList.contains('is-open')) closeProductModal();
    });

    window.addEventListener('nova:auth', (event) => {
      if (event.detail && event.detail.user) location.reload();
    });
  }

  function init() {
    const user = currentUser();
    if (!user) {
      renderGate();
      bind();
      return;
    }
    if (user.role !== 'admin') {
      renderDenied(user);
      bind();
      return;
    }
    const hash = location.hash.replace('#', '');
    if (TAB_IDS.indexOf(hash) >= 0) activeTab = hash;
    renderShell(user);
    bind();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
