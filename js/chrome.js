/* ============================================================
   NOVA Store — шапка, подвал, мобильное меню, нижняя навигация
   ============================================================ */
(function (global) {
  'use strict';

  const App = global.App;
  const { icon, starFilled } = global.ShopIcons;
  const D = global.ShopData;
  const esc = App.escapeHtml;

  const logo = (cls) => `
    <a class="logo ${cls || ''}" href="index.html" aria-label="NOVA — на главную">
      <span class="logo__mark">N</span>
      <span class="logo__text">NOVA<small>store</small></span>
    </a>`;

  function renderHeader() {
    const host = document.getElementById('site-header');
    if (!host) return;
    const user = App.DB.currentUser();
    const isAdmin = user && user.role === 'admin';
    const first = user ? esc(user.name.split(' ')[0]) : '';

    host.innerHTML = `
      <div class="topbar">
        <div class="container topbar__inner">
          <p class="topbar__note">${icon('truck', 16)} Бесплатная доставка при заказе от 5 000 ₽</p>
          <div class="topbar__links">
            <a href="about.html#delivery">Доставка и оплата</a>
            <a href="about.html#faq">Помощь</a>
            <a class="topbar__phone" href="tel:+78005553535">${icon('support', 16)} 8 (800) 555-35-35</a>
          </div>
        </div>
      </div>
      <header class="header">
        <div class="container header__main">
          <button class="icon-btn header__burger" id="burgerBtn" type="button" aria-label="Открыть меню">${icon('menu', 22)}</button>
          ${logo()}
          <form class="search header__search" data-search role="search">
            ${icon('search', 18, 'search__icon')}
            <input class="search__input" type="search" name="q" placeholder="Найти смартфон, ноутбук или наушники" aria-label="Поиск по каталогу" autocomplete="off">
            <button class="search__btn" type="submit">Найти</button>
          </form>
          <div class="header__actions">
            <button class="icon-btn header__theme" id="themeToggle" type="button" aria-label="Переключить тему">${icon(document.documentElement.getAttribute('data-theme') === 'dark' ? 'sun' : 'moon', 20)}</button>
            <button class="user-btn" id="userBtn" type="button">
              <span class="user-btn__icon">${icon(isAdmin ? 'shield' : 'user', 20)}</span>
              <span class="user-btn__text">
                ${user
                  ? `<b>${first}</b><small>${isAdmin ? 'Админ-панель' : 'Личный кабинет'}</small>`
                  : '<b>Войти</b><small>или регистрация</small>'}
              </span>
            </button>
            <a class="icon-btn icon-btn--badge header__fav" href="catalog.html?fav=1" aria-label="Избранное">
              ${icon('heart', 21)}<span class="counter" id="favCount" hidden>0</span>
            </a>
            <a class="cart-btn" href="cart.html" aria-label="Корзина">
              <span class="cart-btn__icon">${icon('bag', 21)}<span class="counter" id="cartCount" hidden>0</span></span>
              <span class="cart-btn__text"><small>Корзина</small><b id="cartTotal">0 ₽</b></span>
            </a>
            <button class="icon-btn header__mobile-user" id="mUserBtn" type="button" aria-label="Профиль">${icon('user', 21)}</button>
            <a class="icon-btn icon-btn--badge header__mobile-cart" href="cart.html" aria-label="Корзина">
              ${icon('bag', 21)}<span class="counter" id="cartCountMobile" hidden>0</span>
            </a>
          </div>
        </div>
        <nav class="nav" aria-label="Основное меню">
          <div class="container nav__inner">
            <a class="nav__all" href="catalog.html">${icon('grid', 18)} Каталог</a>
            <a href="index.html" data-nav="home">Главная</a>
            <a href="catalog.html?cat=Смартфоны">Смартфоны</a>
            <a href="catalog.html?cat=Ноутбуки">Ноутбуки</a>
            <a href="catalog.html?cat=Наушники">Наушники</a>
            <a href="catalog.html?cat=Умные часы">Часы</a>
            <a href="catalog.html?cat=Аксессуары">Аксессуары</a>
            <a href="about.html" data-nav="about">О магазине</a>
            <span class="nav__promo">${icon('zap', 16)} Скидки до 30%</span>
          </div>
        </nav>
      </header>`;
  }

  function drawerUserHtml(user) {
    if (!user) {
      return `
        <div class="drawer__auth">
          <p>Войдите в аккаунт, чтобы управлять заказами и избранным.</p>
          <div class="drawer__auth-btns">
            <button class="btn btn--accent" type="button" data-auth-tab="login">Войти</button>
            <button class="btn btn--outline" type="button" data-auth-tab="register">Регистрация</button>
          </div>
        </div>`;
    }
    const isAdmin = user.role === 'admin';
    return `
      <div class="drawer__profile">
        <span class="avatar">${esc(App.initials(user.name))}</span>
        <div class="drawer__profile-info">
          <b>${esc(user.name)}</b>
          <small>${esc(user.email)}</small>
        </div>
        <a class="drawer__cabinet" href="${isAdmin ? 'admin.html' : 'account.html'}">${isAdmin ? 'Админ-панель' : 'Личный кабинет'} ${icon('chevron-right', 16)}</a>
      </div>`;
  }

  function renderBottomNav() {
    const user = App.DB.currentUser();
    const profileHref = user ? (user.role === 'admin' ? 'admin.html' : 'account.html') : 'account.html';
    const page = document.body.dataset.page || '';
    const item = (key, href, iconName, label) => `
      <a class="bottom-nav__item ${page === key ? 'is-active' : ''}" href="${href}" data-bn="${key}">
        <span class="bottom-nav__icon">${icon(iconName, 22)}${key === 'cart' ? '<span class="counter" id="bnCartCount" hidden>0</span>' : ''}</span>
        <span>${label}</span>
      </a>`;
    return `
      <nav class="bottom-nav" aria-label="Мобильная навигация">
        ${item('home', 'index.html', 'home', 'Главная')}
        ${item('catalog', 'catalog.html', 'grid', 'Каталог')}
        ${item('cart', 'cart.html', 'bag', 'Корзина')}
        ${item('account', profileHref, 'user', user ? 'Кабинет' : 'Профиль')}
      </nav>`;
  }

  function renderFooter() {
    const host = document.getElementById('site-footer');
    if (!host) return;
    host.innerHTML = `
      <footer class="footer">
        <div class="container footer__top">
          <div class="footer__brand">
            ${logo('logo--footer')}
            <p>Техника и гаджеты, которые делают жизнь удобнее. Официальные товары, честные цены и доставка по всей России.</p>
            <div class="footer__socials">
              <a href="https://vk.com/" target="_blank" rel="noopener noreferrer" aria-label="ВКонтакте">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.2 17.4c-5.3 0-8.3-3.6-8.4-9.7h2.6c.1 4.4 2 6.3 3.5 6.7V7.7h2.5v3.8c1.5-.2 3.1-1.9 3.6-3.8H19.5c-.4 2.4-2.2 4.2-3.4 4.9 1.2.6 3.2 2.1 4 5h-2.8c-.6-1.8-2-3.2-3.9-3.4v3.2h-.2z"/></svg>
              </a>
              <a href="https://t.me/" target="_blank" rel="noopener noreferrer" aria-label="Telegram">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.8 4.6 18.9 19c-.2 1-.8 1.2-1.7.8l-4.7-3.5-2.3 2.2c-.3.3-.5.5-1 .5l.4-4.8 8.7-7.9c.4-.3-.1-.5-.6-.2l-10.8 6.8-4.6-1.4c-1-.3-1-.9.2-1.4l18-6.9c.8-.3 1.6.2 1.3 1.4z"/></svg>
              </a>
              <a href="https://youtube.com/" target="_blank" rel="noopener noreferrer" aria-label="YouTube">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.6 7.2a2.8 2.8 0 0 0-2-2C17.9 4.8 12 4.8 12 4.8s-5.9 0-7.6.4a2.8 2.8 0 0 0-2 2A29 29 0 0 0 2 12a29 29 0 0 0 .4 4.8 2.8 2.8 0 0 0 2 2c1.7.4 7.6.4 7.6.4s5.9 0 7.6-.4a2.8 2.8 0 0 0 2-2A29 29 0 0 0 22 12a29 29 0 0 0-.4-4.8zM10 15.2V8.8L15.5 12 10 15.2z"/></svg>
              </a>
            </div>
          </div>
          <div class="footer__col">
            <h3>Каталог</h3>
            <a href="catalog.html?cat=Смартфоны">Смартфоны</a>
            <a href="catalog.html?cat=Ноутбуки">Ноутбуки</a>
            <a href="catalog.html?cat=Наушники">Наушники</a>
            <a href="catalog.html?cat=Умные часы">Умные часы</a>
            <a href="catalog.html?cat=Аксессуары">Аксессуары</a>
          </div>
          <div class="footer__col">
            <h3>Покупателям</h3>
            <a href="about.html#delivery">Доставка и оплата</a>
            <a href="about.html#faq">Вопросы и ответы</a>
            <a href="account.html">Личный кабинет</a>
            <a href="cart.html">Корзина</a>
            <a href="catalog.html?fav=1">Избранное</a>
          </div>
          <div class="footer__col footer__contacts">
            <h3>Контакты</h3>
            <a href="tel:+78005553535">${icon('support', 17)} 8 (800) 555-35-35</a>
            <a href="mailto:hello@nova-store.ru">${icon('mail', 17)} hello@nova-store.ru</a>
            <p>${icon('map-pin', 17)} Москва, ул. Технологическая, 8</p>
            <p>${icon('clock', 17)} Ежедневно с 9:00 до 21:00</p>
          </div>
        </div>
        <div class="container footer__bottom">
          <p>© 2026 NOVA Store. Учебный проект. Все права защищены.</p>
          <div class="footer__pay">
            <span>Visa</span><span>Mastercard</span><span>Мир</span><span>СБП</span>
          </div>
        </div>
      </footer>`;
  }

  function renderChrome() {
    if (!document.getElementById('drawer')) {
      const wrap = document.createElement('div');
      wrap.innerHTML = `
        <div class="drawer-backdrop" id="drawerBackdrop" hidden></div>
        <aside class="drawer" id="drawer" aria-hidden="true" aria-label="Меню">
          <div class="drawer__head">
            ${logo()}
            <button class="icon-btn" id="drawerClose" type="button" aria-label="Закрыть меню">${icon('close', 22)}</button>
          </div>
          <div class="drawer__user" id="drawerUser"></div>
          <nav class="drawer__nav">
            <a href="index.html">${icon('home', 19)} Главная</a>
            <a href="catalog.html">${icon('grid', 19)} Весь каталог</a>
            <p class="drawer__label">Категории</p>
            ${D.CATEGORY_LIST.map((cat) => {
              const meta = D.CATEGORY_META[cat];
              return `<a class="drawer__cat" href="catalog.html?cat=${encodeURIComponent(cat)}">${icon(meta.icon, 18)} ${cat}</a>`;
            }).join('')}
            <p class="drawer__label">Магазин</p>
            <a href="about.html">${icon('info', 19)} О магазине</a>
            <a href="account.html">${icon('user', 19)} Личный кабинет</a>
          </nav>
          <div class="drawer__foot">
            <a href="tel:+78005553535">${icon('support', 18)} 8 (800) 555-35-35</a>
            <p>Ежедневно с 9:00 до 21:00</p>
          </div>
        </aside>
        <div class="toasts" id="toasts" aria-live="polite"></div>
        <div class="modal" id="authModal" hidden></div>
        <div class="modal" id="confirmModal" hidden></div>
        ${renderBottomNav()}`;
      while (wrap.firstChild) document.body.appendChild(wrap.firstChild);
    } else {
      const bottom = document.querySelector('.bottom-nav');
      if (bottom) bottom.outerHTML = renderBottomNav();
    }
    updateChrome();
  }

  function updateChrome() {
    const host = document.getElementById('drawerUser');
    if (host) host.innerHTML = drawerUserHtml(App.DB.currentUser());
  }

  function renderAll() {
    renderHeader();
    renderFooter();
    renderChrome();
    if (global.App.updateCounts) global.App.updateCounts();
  }

  global.App = Object.assign(global.App, {
    renderHeader: renderHeader,
    renderFooter: renderFooter,
    renderChrome: renderChrome,
    updateChrome: updateChrome,
    renderAll: renderAll
  });
})(window);
