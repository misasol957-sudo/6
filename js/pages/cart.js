/* NOVA Store — корзина, промокод, оформление заказа */
(function () {
  'use strict';

  const App = window.App;
  const { icon } = window.ShopIcons;
  const esc = App.escapeHtml;
  const $ = (id) => document.getElementById(id);
  const PROMO_KEY = 'nova:promo';
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  let view = 'cart';           // cart | checkout | success
  let deliveryMethod = 'courier';
  let lastOrder = null;

  const getPromo = () => {
    try { return sessionStorage.getItem(PROMO_KEY) || ''; } catch (e) { return ''; }
  };
  const setPromo = (code) => {
    try {
      if (code) sessionStorage.setItem(PROMO_KEY, code);
      else sessionStorage.removeItem(PROMO_KEY);
    } catch (e) { /* ignore */ }
  };

  function totals(method) {
    const items = App.DB.cartItems();
    const count = items.reduce((s, i) => s + i.qty, 0);
    const subtotal = items.reduce((s, i) => s + i.product.price * i.qty, 0);
    const promo = getPromo();
    const discount = promo === 'NOVA10' ? Math.round(subtotal * 0.1) : 0;
    const delivery = App.deliveryCost(subtotal, discount, method || deliveryMethod);
    return { items: items, count: count, subtotal: subtotal, discount: discount, delivery: delivery, total: subtotal - discount + delivery, promo: promo };
  }

  function summaryRows(t, idPrefix) {
    return `
      <div class="summary-row"><span>Товары (${t.count})</span><b>${App.formatPrice(t.subtotal)}</b></div>
      ${t.discount > 0 ? `<div class="summary-row"><span>Скидка по промокоду</span><b class="text-sale">−${App.formatPrice(t.discount)}</b></div>` : ''}
      <div class="summary-row"><span>Доставка</span><b ${idPrefix ? `id="${idPrefix}Delivery"` : ''}>${t.delivery === 0 ? 'Бесплатно' : App.formatPrice(t.delivery)}</b></div>`;
  }

  /* ---------- корзина ---------- */
  function renderCart() {
    const t = totals('courier');
    $('crumbCurrent').textContent = 'Корзина';
    $('cartTitle').textContent = 'Корзина';
    $('cartSubtitle').textContent = t.count > 0
      ? t.count + ' ' + App.plural(t.count, ['товар', 'товара', 'товаров']) + ' готовы к оформлению'
      : '';

    if (t.count === 0) {
      $('cartRoot').innerHTML = `
        <div class="empty">
          <span class="empty__icon">${icon('bag', 32)}</span>
          <h3>Ваша корзина пуста</h3>
          <p>Добавьте товары из каталога — мы бережно доставим их до вашей двери.</p>
          <a class="btn btn--accent" href="catalog.html">Перейти в каталог</a>
        </div>`;
      return;
    }

    const itemsHtml = t.items.map(({ product: p, qty }) => `
      <div class="cart-item" data-id="${p.id}">
        <a class="cart-item__media" href="product.html?id=${p.id}" style="--c1:${p.colors[0]};--c2:${p.colors[1]}" aria-label="${esc(p.title)}">${App.mediaFor(p, 38)}</a>
        <div class="cart-item__info">
          <span class="cart-item__cat">${esc(p.category)}</span>
          <a class="cart-item__title" href="product.html?id=${p.id}">${esc(p.title)}</a>
          <div class="cart-item__controls">
            <div class="qty qty--sm">
              <button type="button" data-cart-minus="${p.id}" aria-label="Уменьшить количество">${icon('minus', 15)}</button>
              <span>${qty}</span>
              <button type="button" data-cart-plus="${p.id}" aria-label="Увеличить количество">${icon('plus', 15)}</button>
            </div>
            <button class="link-btn" type="button" data-cart-remove="${p.id}">${icon('trash', 15)} Удалить</button>
          </div>
        </div>
        <div class="cart-item__price">
          <b>${App.formatPrice(p.price * qty)}</b>
          ${p.oldPrice ? `<s>${App.formatPrice(p.oldPrice * qty)}</s>` : ''}
        </div>
      </div>`).join('');

    const promoHtml = t.promo
      ? `<div class="promo-ok"><span>${icon('check', 16)} Промокод ${esc(t.promo)} применён</span><button type="button" id="promoRemove" aria-label="Убрать промокод">${icon('close', 15)}</button></div>`
      : `<div class="promo-box">
           <input type="text" id="promoInput" placeholder="Промокод" aria-label="Промокод" autocomplete="off">
           <button type="button" id="promoApply">Применить</button>
         </div>
         <p class="promo-hint">Попробуйте промокод <b>NOVA10</b> — скидка 10% на заказ</p>`;

    $('cartRoot').innerHTML = `
      <div class="cart-layout">
        <div class="cart-list">${itemsHtml}</div>
        <aside class="cart-summary">
          <h2>Ваш заказ</h2>
          ${promoHtml}
          ${summaryRows(t)}
          <div class="summary-total"><span>Итого</span><b>${App.formatPrice(t.total)}</b></div>
          <button class="btn btn--accent btn--lg btn--block" type="button" id="checkoutBtn">Оформить заказ</button>
          <p class="summary-note">${icon('lock', 14)} Безопасная оплата и защита покупателя</p>
        </aside>
      </div>`;
  }

  /* ---------- оформление ---------- */
  function renderCheckout() {
    const t = totals(deliveryMethod);
    const user = App.DB.currentUser();
    $('crumbCurrent').textContent = 'Оформление заказа';
    $('cartTitle').textContent = 'Оформление заказа';
    $('cartSubtitle').textContent = 'Заполните контактные данные и выберите способ доставки';

    const summaryItems = t.items.map(({ product: p, qty }) => `
      <div class="summary-item">
        <span class="summary-item__media" style="--c1:${p.colors[0]};--c2:${p.colors[1]}">${App.mediaFor(p, 20)}</span>
        <span class="summary-item__title">${esc(p.title)}<small>${qty} шт. × ${App.formatPrice(p.price)}</small></span>
        <span class="summary-item__price">${App.formatPrice(p.price * qty)}</span>
      </div>`).join('');

    const option = (name, value, checked, title, note, price) => `
      <label class="option ${checked ? 'is-checked' : ''}">
        <input type="radio" name="${name}" value="${value}" ${checked ? 'checked' : ''}>
        <span>${title}<small>${note}</small></span>
        ${price != null ? `<b>${price}</b>` : ''}
      </label>`;

    $('cartRoot').innerHTML = `
      <div class="checkout">
        <form class="checkout__form" id="checkoutForm" novalidate>
          <h2>Контактные данные</h2>
          <div class="checkout__grid">
            <label class="field">
              <span>Имя и фамилия</span>
              <input name="name" value="${user ? esc(user.name) : ''}" placeholder="Иван Петров" autocomplete="name">
              <small class="field__error"></small>
            </label>
            <label class="field">
              <span>Телефон</span>
              <input name="phone" type="tel" value="${user ? esc(user.phone || '') : ''}" placeholder="+7 (900) 000-00-00" autocomplete="tel">
              <small class="field__error"></small>
            </label>
            <label class="field">
              <span>Email</span>
              <input name="email" type="email" value="${user ? esc(user.email) : ''}" placeholder="you@example.com" autocomplete="email">
              <small class="field__error"></small>
            </label>
            <label class="field">
              <span>Город</span>
              <input name="city" placeholder="Москва" autocomplete="address-level2">
              <small class="field__error"></small>
            </label>
            <label class="field field--full">
              <span>Адрес доставки</span>
              <input name="address" placeholder="Улица, дом, квартира" autocomplete="street-address">
              <small class="field__error"></small>
            </label>
          </div>

          <h3>Способ доставки</h3>
          <div class="option-grid">
            ${option('delivery', 'courier', deliveryMethod === 'courier', 'Курьером', '1–3 дня, бесплатно от 5 000 ₽', 'от 390 ₽')}
            ${option('delivery', 'pickup', deliveryMethod === 'pickup', 'Самовывоз', 'Москва, ул. Технологическая, 8', 'Бесплатно')}
          </div>

          <h3>Способ оплаты</h3>
          <div class="option-grid">
            ${option('payment', 'card', true, 'Картой онлайн', 'Visa, Mastercard, Мир')}
            ${option('payment', 'sbp', false, 'СБП', 'Оплата по QR-коду')}
            ${option('payment', 'cash', false, 'При получении', 'Наличными или картой курьеру')}
          </div>

          <label class="field">
            <span>Комментарий к заказу</span>
            <textarea name="comment" placeholder="Необязательно: удобное время доставки, пожелания"></textarea>
          </label>
          <p class="form-error" data-form-error hidden></p>

          <div class="checkout__actions">
            <button class="btn btn--accent btn--lg" type="submit">${icon('check', 18)} Подтвердить заказ</button>
            <button class="back-link" type="button" id="backToCart">${icon('arrow-left', 16)} Вернуться в корзину</button>
          </div>
        </form>

        <aside class="cart-summary customer-summary">
          <h2>Ваш заказ</h2>
          <div class="summary-items">${summaryItems}</div>
          ${summaryRows(t, 'co')}
          ${t.discount > 0 ? '' : ''}
          <div class="summary-total"><span>Итого</span><b id="coTotal">${App.formatPrice(t.total)}</b></div>
          <p class="summary-note">${icon('lock', 14)} Данные защищены и не передаются третьим лицам</p>
        </aside>
      </div>`;
  }

  function refreshCheckoutSummary() {
    const t = totals(deliveryMethod);
    const deliveryEl = $('coDelivery');
    const totalEl = $('coTotal');
    if (deliveryEl) deliveryEl.textContent = t.delivery === 0 ? 'Бесплатно' : App.formatPrice(t.delivery);
    if (totalEl) totalEl.textContent = App.formatPrice(t.total);
    const discountRow = document.querySelector('.customer-summary .text-sale');
    if (discountRow && t.discount > 0) discountRow.textContent = '−' + App.formatPrice(t.discount);
  }

  function validateCheckout(form) {
    const el = form.elements;
    const fields = ['name', 'phone', 'email', 'city', 'address'];
    fields.forEach((name) => App.setFieldError(el[name], ''));
    App.setFormError(form, '');
    let valid = true;

    if (el.name.value.trim().length < 2) { App.setFieldError(el.name, 'Укажите имя и фамилию'); valid = false; }
    if (el.phone.value.replace(/\D/g, '').length < 10) { App.setFieldError(el.phone, 'Введите телефон полностью'); valid = false; }
    if (!EMAIL_RE.test(el.email.value.trim())) { App.setFieldError(el.email, 'Проверьте формат email'); valid = false; }

    if (deliveryMethod === 'courier') {
      if (el.city.value.trim().length < 2) { App.setFieldError(el.city, 'Укажите город'); valid = false; }
      if (el.address.value.trim().length < 5) { App.setFieldError(el.address, 'Укажите улицу, дом и квартиру'); valid = false; }
    }
    return valid;
  }

  function submitOrder(form) {
    if (!validateCheckout(form)) {
      const firstInvalid = form.querySelector('.field.is-invalid input');
      if (firstInvalid) firstInvalid.focus();
      return;
    }
    const el = form.elements;

    const t = totals(deliveryMethod);
    if (t.items.length === 0) { render(); return; }

    const deliveryMethodLabel = deliveryMethod === 'pickup'
      ? 'Самовывоз: Москва, ул. Технологическая, 8'
      : el.city.value.trim() + ', ' + el.address.value.trim();

    const order = App.DB.createOrder({
      userId: App.DB.currentUser() ? App.DB.currentUser().id : null,
      items: t.items.map(({ product: p, qty }) => ({
        productId: p.id, title: p.title, icon: p.icon, colors: p.colors, price: p.price, qty: qty
      })),
      subtotal: t.subtotal,
      discount: t.discount,
      delivery: t.delivery,
      total: t.total,
      payment: el.payment.value,
      deliveryMethod: deliveryMethod,
      comment: el.comment.value.trim(),
      customer: {
        name: el.name.value.trim(),
        phone: el.phone.value.trim(),
        email: el.email.value.trim(),
        city: el.city.value.trim(),
        address: deliveryMethodLabel
      }
    });

    // уменьшаем остатки товаров
    const products = App.DB.products();
    t.items.forEach(({ product: p, qty }) => {
      const target = products.find((x) => x.id === p.id);
      if (target) target.stock = Math.max(0, target.stock - qty);
    });
    App.DB.saveProducts(products);
    App.DB.clearCart();
    setPromo('');
    lastOrder = order;
    view = 'success';
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ---------- успех ---------- */
  function renderSuccess() {
    const order = lastOrder;
    const user = App.DB.currentUser();
    $('crumbCurrent').textContent = 'Заказ оформлен';
    $('cartTitle').textContent = 'Спасибо за заказ!';
    $('cartSubtitle').textContent = '';
    $('cartRoot').innerHTML = `
      <div class="order-success">
        <span class="order-success__icon">${icon('check', 38)}</span>
        <h2>Заказ успешно оформлен!</h2>
        <p>Мы уже начали собирать ваш заказ. Менеджер свяжется с вами в ближайшее время, чтобы подтвердить детали доставки.</p>
        <span class="order-success__num">Заказ ${esc(order.id)}</span>
        <p>Сумма заказа: <b style="color:var(--ink)">${App.formatPrice(order.total)}</b> · Оплата: ${esc(window.ShopData.PAYMENT_LABELS[order.payment] || '')}</p>
        <div class="order-success__actions" style="margin-top:20px">
          ${user ? `<a class="btn btn--accent btn--lg" href="account.html#orders">${icon('package', 18)} Мои заказы</a>` : ''}
          <a class="btn btn--ghost btn--lg" href="catalog.html">Продолжить покупки</a>
        </div>
      </div>`;
  }

  function render() {
    if (view === 'checkout') {
      const t = totals(deliveryMethod);
      if (t.count === 0) view = 'cart';
    }
    if (view === 'cart') renderCart();
    else if (view === 'checkout') renderCheckout();
    else if (view === 'success' && lastOrder) renderSuccess();
    App.updateCounts();
  }

  /* ---------- события ---------- */
  function bind() {
    $('cartRoot').addEventListener('click', (event) => {
      const plus = event.target.closest('[data-cart-plus]');
      if (plus) {
        const item = App.DB.cart().find((i) => i.id === plus.dataset.cartPlus);
        if (item) App.DB.setCartQty(item.id, item.qty + 1);
        render();
        return;
      }
      const minus = event.target.closest('[data-cart-minus]');
      if (minus) {
        const item = App.DB.cart().find((i) => i.id === minus.dataset.cartMinus);
        if (item) App.DB.setCartQty(item.id, item.qty - 1);
        render();
        return;
      }
      const remove = event.target.closest('[data-cart-remove]');
      if (remove) {
        const product = App.DB.product(remove.dataset.cartRemove);
        App.DB.removeFromCart(remove.dataset.cartRemove);
        if (product) App.toast('«' + product.title + '» удалён из корзины', 'info');
        render();
        return;
      }
      if (event.target.closest('#checkoutBtn')) {
        view = 'checkout';
        deliveryMethod = 'courier';
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      if (event.target.closest('#promoApply')) {
        const input = $('promoInput');
        const code = (input ? input.value : '').trim().toUpperCase();
        if (code === 'NOVA10') {
          setPromo(code);
          App.toast('Промокод применён: скидка 10%');
          render();
        } else {
          App.toast('Промокод не найден или уже не действует', 'error');
        }
        return;
      }
      if (event.target.closest('#promoRemove')) {
        setPromo('');
        App.toast('Промокод убран', 'info');
        render();
        return;
      }
      if (event.target.closest('#backToCart')) {
        view = 'cart';
        render();
        return;
      }
    });

    $('cartRoot').addEventListener('change', (event) => {
      const radio = event.target.closest('input[name="delivery"]');
      if (radio) {
        deliveryMethod = radio.value;
        document.querySelectorAll('input[name="delivery"]').forEach((r) => {
          r.closest('.option').classList.toggle('is-checked', r.checked);
        });
        const cityField = document.querySelector('#checkoutForm [name="city"]');
        const addrField = document.querySelector('#checkoutForm [name="address"]');
        if (cityField && addrField) {
          const isPickup = deliveryMethod === 'pickup';
          cityField.closest('.field').style.opacity = isPickup ? '.5' : '1';
          addrField.closest('.field').style.opacity = isPickup ? '.5' : '1';
        }
        refreshCheckoutSummary();
        return;
      }
      const payRadio = event.target.closest('input[name="payment"]');
      if (payRadio) {
        document.querySelectorAll('input[name="payment"]').forEach((r) => {
          r.closest('.option').classList.toggle('is-checked', r.checked);
        });
      }
    });

    $('cartRoot').addEventListener('submit', (event) => {
      if (event.target.id === 'checkoutForm') {
        event.preventDefault();
        submitOrder(event.target);
      }
    });

    $('cartRoot').addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && event.target.id === 'promoInput') {
        event.preventDefault();
        const btn = $('promoApply');
        if (btn) btn.click();
      }
    });
  }

  function init() {
    bind();
    render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
