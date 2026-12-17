/* ============================================================
   NOVA Store — карточки товаров, корзина, избранное, поиск
   ============================================================ */
(function (global) {
  'use strict';

  const App = global.App;
  const { icon, starFilled } = global.ShopIcons;
  const esc = App.escapeHtml;

  const isFavorite = (id) => App.DB.favorites().indexOf(id) >= 0;
  const inCart = (id) => App.DB.cart().some((i) => i.id === id);

  function mediaFor(item, size) {
    if (item && item.image) {
      const alt = esc(item.title || '');
      return '<img class="media-img" src="' + esc(item.image) + '" alt="' + alt + '" loading="lazy">';
    }
    return icon(item ? item.icon : 'info', size);
  }

  function buyButtonHtml(product, extraClass) {
    const added = inCart(product.id);
    return `<button class="btn btn--accent p-card__buy ${extraClass || ''} ${added ? 'is-added' : ''}" type="button" data-add="${product.id}">
      ${icon(added ? 'check' : 'bag', 18)} <span>${added ? 'В корзине' : 'В корзину'}</span>
    </button>`;
  }

  function productCard(product, options) {
    options = options || {};
    const p = product;
    const fav = isFavorite(p.id);
    const discount = App.discountPercent(p);
    return `
      <article class="p-card ${options.className || ''}" data-product-card="${p.id}">
        <div class="p-card__top">
          <a class="p-card__media" href="product.html?id=${p.id}" style="--c1:${p.colors[0]};--c2:${p.colors[1]}" aria-label="${esc(p.title)}">
            ${p.badge ? `<span class="p-card__badge ${App.badgeClass(p.badge)}">${esc(p.badge)}</span>` : ''}
            <span class="p-card__glyph">${App.mediaFor(p, 92)}</span>
          </a>
          <button class="p-card__fav ${fav ? 'is-active' : ''}" type="button" data-fav="${p.id}" aria-label="${fav ? 'Убрать из избранного' : 'Добавить в избранное'}" aria-pressed="${fav}">
            ${icon('heart', 19)}
          </button>
        </div>
        <div class="p-card__body">
          <span class="p-card__cat">${esc(p.category)}</span>
          <h3 class="p-card__title"><a href="product.html?id=${p.id}">${esc(p.title)}</a></h3>
          <div class="rating p-card__rating">
            ${starFilled(14)} <b>${Number(p.rating).toFixed(1)}</b>
            <span class="rating__count">(${p.reviews})</span>
          </div>
          <div class="p-card__prices">
            <b class="p-card__price">${App.formatPrice(p.price)}</b>
            ${p.oldPrice ? `<s class="p-card__old">${App.formatPrice(p.oldPrice)}</s>` : ''}
            ${discount && !p.badge ? `<span class="p-card__discount">−${discount}%</span>` : ''}
          </div>
          ${options.showBuy === false ? '' : buyButtonHtml(p)}
        </div>
      </article>`;
  }

  function updateCounts() {
    const count = App.DB.cartCount();
    const subtotal = App.DB.cartSubtotal();
    const favs = App.DB.favorites().length;

    ['cartCount', 'cartCountMobile', 'bnCartCount'].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.textContent = count;
      el.hidden = count === 0;
    });
    const totalEl = document.getElementById('cartTotal');
    if (totalEl) totalEl.textContent = App.formatPrice(subtotal);
    const favEl = document.getElementById('favCount');
    if (favEl) {
      favEl.textContent = favs;
      favEl.hidden = favs === 0;
    }

    document.querySelectorAll('[data-add]').forEach((btn) => {
      const id = btn.dataset.add;
      const added = inCart(id);
      btn.classList.toggle('is-added', added);
      const label = btn.querySelector('span');
      if (label) label.textContent = added ? 'В корзине' : 'В корзину';
      const svg = btn.querySelector('svg');
      if (svg) svg.outerHTML = icon(added ? 'check' : 'bag', 18);
    });

    document.querySelectorAll('[data-fav]').forEach((btn) => {
      const active = isFavorite(btn.dataset.fav);
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.setAttribute('aria-label', active ? 'Убрать из избранного' : 'Добавить в избранное');
    });
  }

  /* ---------- события ---------- */
  document.addEventListener('click', (event) => {
    const add = event.target.closest('[data-add]');
    if (add) {
      event.preventDefault();
      const id = add.dataset.add;
      let qty = 1;
      if (add.dataset.qtySource) {
        const input = document.querySelector(add.dataset.qtySource);
        if (input) qty = Math.max(1, parseInt(input.value, 10) || 1);
      }
      App.DB.addToCart(id, qty);
      const product = App.DB.product(id);
      App.toast('«' + (product ? product.title : 'Товар') + '» добавлен в корзину');
      return;
    }

    const fav = event.target.closest('[data-fav]');
    if (fav) {
      event.preventDefault();
      const active = App.DB.toggleFavorite(fav.dataset.fav);
      App.toast(active ? 'Товар добавлен в избранное' : 'Товар убран из избранного', active ? 'success' : 'info');
    }
  });

  document.addEventListener('submit', (event) => {
    const form = event.target;
    if (form.matches('[data-search]')) {
      event.preventDefault();
      const q = (form.querySelector('input[name="q"]') || {}).value || '';
      location.href = 'catalog.html' + (q.trim() ? '?q=' + encodeURIComponent(q.trim()) : '');
    }
  });

  global.addEventListener('nova:cart', updateCounts);
  global.addEventListener('nova:fav', updateCounts);
  global.addEventListener('nova:auth', () => {
    App.updateChrome();
    updateCounts();
  });

  function applyTheme(theme) {
    const next = (theme === 'light' || theme === 'dark') ? theme : 'light';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem('nova:theme', next); } catch (e) { /* ignore */ }
    const btn = document.getElementById('themeToggle');
    if (btn) {
      const ic = global.ShopIcons ? global.ShopIcons.icon : null;
      btn.innerHTML = ic ? ic(next === 'dark' ? 'sun' : 'moon', 20) : (next === 'dark' ? '☀' : '🌙');
      btn.setAttribute('aria-label', next === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему');
      btn.setAttribute('aria-pressed', String(next === 'dark'));
    }
  }

  global.addEventListener('nova:theme', (event) => {
    const theme = event && event.detail && event.detail.theme;
    applyTheme(theme || (document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'));
  });

  document.addEventListener('click', (event) => {
    const toggle = event.target.closest('#themeToggle');
    if (!toggle) return;
    event.preventDefault();
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    applyTheme(next);
  });

  function hydrateIcons(root) {
    (root || document).querySelectorAll('[data-ic]').forEach((el) => {
      if (el.dataset.icDone) return;
      el.innerHTML = icon(el.dataset.ic, parseInt(el.dataset.size, 10) || 20);
      el.dataset.icDone = '1';
    });
  }

  function init() {
    App.renderAll();
    hydrateIcons();
    updateCounts();
    applyTheme(document.documentElement.getAttribute('data-theme') || 'light');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  global.App = Object.assign(global.App, {
    productCard: productCard,
    updateCounts: updateCounts,
    hydrateIcons: hydrateIcons,
    isFavorite: isFavorite,
    inCart: inCart,
    buyButtonHtml: buyButtonHtml,
    mediaFor: mediaFor
  });
})(window);
