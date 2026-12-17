/* NOVA Store — главная страница */
(function () {
  'use strict';

  const App = window.App;
  const { icon } = window.ShopIcons;
  const D = window.ShopData;

  function renderCategories() {
    const host = document.getElementById('catGrid');
    if (!host) return;
    const products = App.DB.products();
    host.innerHTML = D.CATEGORY_LIST.map((cat) => {
      const meta = D.CATEGORY_META[cat];
      const count = products.filter((p) => p.category === cat).length;
      return `
        <a class="cat-card" href="catalog.html?cat=${encodeURIComponent(cat)}">
          <span class="cat-card__icon" style="--c1:${meta.colors[0]};--c2:${meta.colors[1]}">${icon(meta.icon, 22)}</span>
          <span class="cat-card__text">
            <b>${cat}</b>
            <small>${count} ${App.plural(count, ['товар', 'товара', 'товаров'])}</small>
          </span>
        </a>`;
    }).join('');
  }

  function renderPopular() {
    const host = document.getElementById('popularRow');
    if (!host) return;
    const products = App.DB.products().slice()
      .sort((a, b) => b.reviews - a.reviews)
      .slice(0, 8);
    host.innerHTML = products.map((p) => App.productCard(p)).join('');
  }

  function renderNew() {
    const host = document.getElementById('newGrid');
    if (!host) return;
    const products = App.DB.products().slice()
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 4);
    host.innerHTML = products.map((p) => App.productCard(p)).join('');
  }

  function bindSubscribe() {
    const form = document.getElementById('subscribeForm');
    if (!form) return;
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const emailInput = form.elements.email;
      const email = emailInput.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        App.toast('Укажите корректный email', 'error');
        emailInput.focus();
        return;
      }
      App.toast('Спасибо за подписку! Промокод NOVA10 уже ждёт вас.');
      form.reset();
    });
  }

  function render() {
    renderCategories();
    renderPopular();
    renderNew();
    bindSubscribe();
    App.updateCounts();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render);
  else render();
})();
