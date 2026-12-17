/* NOVA Store — страница товара */
(function () {
  'use strict';

  const App = window.App;
  const { icon, starFilled } = window.ShopIcons;
  const esc = App.escapeHtml;
  const $ = (id) => document.getElementById(id);

  const REVIEW_TEMPLATES = [
    { name: 'Алексей М.', rating: 5, text: 'Пользуюсь неделю — полёт нормальный. Качество сборки отличное, всё работает как заявлено. Доставили на следующий день.' },
    { name: 'Мария К.', rating: 5, text: 'Заказывала в подарок, упаковка аккуратная, товар оригинальный. Продавец быстро ответил на вопросы, рекомендую!' },
    { name: 'Дмитрий С.', rating: 4, text: 'В целом доволен покупкой, соотношение цены и качества хорошее. Есть пара мелких пожеланий, но за эти деньги — отличный вариант.' }
  ];

  function reviewDate(daysAgo) {
    const d = new Date(2026, 11, 17);
    d.setDate(d.getDate() - daysAgo);
    return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  function reviewsHtml(product) {
    const seed = parseInt(String(product.id).replace(/\D/g, ''), 10) || 1;
    return '<div class="reviews">' + REVIEW_TEMPLATES.map((review, idx) => `
      <div class="review">
        <div class="review__head">
          <span class="avatar">${esc(App.initials(review.name))}</span>
          <div><b>${esc(review.name)}</b><small>${reviewDate(5 + idx * 9 + (seed % 5) * 3)}</small></div>
          <span class="review__rating">${Array.from({ length: review.rating }).map(() => starFilled(14)).join('')}</span>
        </div>
        <p>${esc(review.text)}</p>
      </div>`).join('') + '</div>';
  }

  function specsHtml(product) {
    return '<table class="specs-table"><tbody>' + product.specs.map((row) =>
      `<tr><th>${esc(row[0])}</th><td>${esc(row[1])}</td></tr>`
    ).join('') + '</tbody></table>';
  }

  function renderNotFound() {
    $('productRoot').innerHTML = `
      <div class="empty product-missing">
        <span class="empty__icon">${icon('search', 30)}</span>
        <h3>Товар не найден</h3>
        <p>Возможно, он был удалён или ссылка устарела. Загляните в каталог — там ещё много интересного.</p>
        <a class="btn btn--accent" href="catalog.html">Перейти в каталог</a>
      </div>`;
    $('breadcrumbs').innerHTML = '<a href="index.html">Главная</a><span class="sep">/</span><a href="catalog.html">Каталог</a>';
    $('relatedSection').hidden = true;
  }

  function renderRelated(product) {
    const products = App.DB.products();
    const same = products.filter((p) => p.category === product.category && p.id !== product.id);
    const others = products.filter((p) => p.category !== product.category && p.id !== product.id)
      .sort((a, b) => b.rating - a.rating);
    const list = same.concat(others).slice(0, 4);
    if (list.length === 0) {
      $('relatedSection').hidden = true;
      return;
    }
    $('relatedSection').hidden = false;
    $('relatedRow').innerHTML = list.map((p) => App.productCard(p)).join('');
  }

  function bindProduct(product) {
    const qtyInput = $('qtyInput');
    const max = Math.max(1, product.stock);
    const clamp = (value) => Math.min(max, Math.max(1, parseInt(value, 10) || 1));

    $('qtyMinus').addEventListener('click', () => { qtyInput.value = clamp(parseInt(qtyInput.value, 10) - 1); });
    $('qtyPlus').addEventListener('click', () => { qtyInput.value = clamp(parseInt(qtyInput.value, 10) + 1); });
    qtyInput.addEventListener('change', () => { qtyInput.value = clamp(qtyInput.value); });

    $('buyNow').addEventListener('click', () => {
      App.DB.addToCart(product.id, clamp(qtyInput.value));
      location.href = 'cart.html';
    });

    document.querySelectorAll('[data-swatch]').forEach((swatch) => {
      swatch.addEventListener('click', () => {
        document.querySelectorAll('[data-swatch]').forEach((s) => s.classList.remove('is-active'));
        swatch.classList.add('is-active');
      });
    });

    const tabs = document.querySelectorAll('.tabs [data-tab]');
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        tabs.forEach((t) => t.classList.toggle('is-active', t === tab));
        document.querySelectorAll('.product-tabs [data-panel]').forEach((panel) => {
          panel.hidden = panel.dataset.panel !== tab.dataset.tab;
        });
      });
    });
  }

  function render() {
    const params = new URLSearchParams(location.search);
    const id = params.get('id');
    const product = id ? App.DB.product(id) : null;

    if (!product) {
      renderNotFound();
      return;
    }

    document.title = product.title + ' — NOVA';
    $('breadcrumbs').innerHTML = `
      <a href="index.html">Главная</a><span class="sep">/</span>
      <a href="catalog.html">Каталог</a><span class="sep">/</span>
      <a href="catalog.html?cat=${encodeURIComponent(product.category)}">${esc(product.category)}</a><span class="sep">/</span>
      <span>${esc(product.title)}</span>`;

    const discount = App.discountPercent(product);
    const fav = App.isFavorite(product.id);
    const added = App.inCart(product.id);
    const inStock = product.stock > 0;

    $('productRoot').innerHTML = `
      <article class="product">
        <div class="product__gallery">
          <div class="product-visual" style="--c1:${product.colors[0]};--c2:${product.colors[1]}">
            ${product.badge ? `<span class="p-card__badge ${App.badgeClass(product.badge)} product-visual__badge">${esc(product.badge)}</span>` : ''}
            <span class="product-visual__glyph">${App.mediaFor(product, 150)}</span>
          </div>
        </div>
        <div class="product__info">
          <span class="product__cat">${esc(product.category)}</span>
          <h1>${esc(product.title)}</h1>
          <div class="product__meta">
            <span class="rating">${starFilled(15)} <b>${Number(product.rating).toFixed(1)}</b> <span class="rating__count">(${product.reviews} отзывов)</span></span>
            <span class="stock-ok">${icon('check', 15)} ${inStock ? 'В наличии: ' + product.stock + ' шт.' : 'Под заказ'}</span>
          </div>
          <p class="product__short">${esc(product.short)}</p>
          <div class="product__price-row">
            <b>${App.formatPrice(product.price)}</b>
            ${product.oldPrice ? `<s>${App.formatPrice(product.oldPrice)}</s><span class="pill pill--sale">−${discount}%</span>` : ''}
          </div>
          <div class="product__variants">
            <span>Цвет:</span>
            <button class="swatch is-active" type="button" data-swatch style="--c1:${product.colors[0]};--c2:${product.colors[1]}" aria-label="Основной цвет"></button>
            <button class="swatch" type="button" data-swatch style="--c1:#1f2937;--c2:#64748b" aria-label="Графит"></button>
            <button class="swatch" type="button" data-swatch style="--c1:#e2e8f0;--c2:#94a3b8" aria-label="Серебристый"></button>
          </div>
          <div class="product__buy" data-qty-root>
            <div class="qty">
              <button type="button" id="qtyMinus" aria-label="Уменьшить количество">${icon('minus', 18)}</button>
              <input id="qtyInput" type="number" value="1" min="1" max="${Math.max(1, product.stock)}" aria-label="Количество">
              <button type="button" id="qtyPlus" aria-label="Увеличить количество">${icon('plus', 18)}</button>
            </div>
            <button class="btn btn--accent btn--lg ${added ? 'is-added' : ''}" type="button" data-add="${product.id}" data-qty-source="#qtyInput" ${inStock ? '' : 'disabled'}>
              ${icon(added ? 'check' : 'bag', 18)} <span>${added ? 'В корзине' : 'В корзину'}</span>
            </button>
            <button class="product__fav ${fav ? 'is-active' : ''}" type="button" data-fav="${product.id}" aria-label="В избранное">${icon('heart', 21)}</button>
            <button class="btn btn--dark btn--lg" type="button" id="buyNow">${icon('zap', 18)} Купить сейчас</button>
          </div>
          <ul class="product__perks">
            <li>${icon('truck', 19)} Доставка 1–3 дня · бесплатно от 5 000 ₽</li>
            <li>${icon('shield', 19)} Официальная гарантия 12 месяцев</li>
            <li>${icon('refresh', 19)} Возврат и обмен в течение 14 дней</li>
          </ul>
        </div>
      </article>

      <!-- Смартфон: аккордеон -->
      <div class="product-accordion">
        <details class="acc" open>
          <summary>Описание ${icon('chevron-down', 18)}</summary>
          <div class="acc__body"><p>${esc(product.description)}</p></div>
        </details>
        <details class="acc">
          <summary>Характеристики ${icon('chevron-down', 18)}</summary>
          <div class="acc__body">${specsHtml(product)}</div>
        </details>
        <details class="acc">
          <summary>Отзывы (${product.reviews}) ${icon('chevron-down', 18)}</summary>
          <div class="acc__body">${reviewsHtml(product)}</div>
        </details>
      </div>

      <!-- Компьютер: вкладки -->
      <section class="product-tabs">
        <div class="tabs" role="tablist">
          <button type="button" class="is-active" data-tab="desc" role="tab">Описание</button>
          <button type="button" data-tab="specs" role="tab">Характеристики</button>
          <button type="button" data-tab="reviews" role="tab">Отзывы (${product.reviews})</button>
        </div>
        <div class="tab-panel" data-panel="desc"><p>${esc(product.description)}</p></div>
        <div class="tab-panel" data-panel="specs" hidden>${specsHtml(product)}</div>
        <div class="tab-panel" data-panel="reviews" hidden>${reviewsHtml(product)}</div>
      </section>`;

    bindProduct(product);
    renderRelated(product);
    App.updateCounts();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render);
  else render();
})();
