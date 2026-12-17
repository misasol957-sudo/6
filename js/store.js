/* ============================================================
   NOVA Store — хранилище (localStorage) и утилиты
   ============================================================ */
(function (global) {
  'use strict';

  const D = global.ShopData;
  const KEYS = {
    products: 'nova:products',
    users: 'nova:users',
    orders: 'nova:orders',
    cart: 'nova:cart',
    favorites: 'nova:favorites',
    session: 'nova:session',
    messages: 'nova:messages'
  };

  const read = (key, fallback) => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  };
  const write = (key, value) => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* ignore */ }
  };
  const emit = (name, detail) => {
    global.dispatchEvent(new CustomEvent('nova:' + name, { detail: detail }));
  };

  /* ---------- первичное наполнение ---------- */
  if (!localStorage.getItem(KEYS.products)) write(KEYS.products, D.PRODUCTS);
  if (!localStorage.getItem(KEYS.users)) write(KEYS.users, D.USERS);
  if (!localStorage.getItem(KEYS.orders)) write(KEYS.orders, D.createSeedOrders(D.PRODUCTS));
  if (!localStorage.getItem(KEYS.cart)) write(KEYS.cart, []);
  if (!localStorage.getItem(KEYS.favorites)) write(KEYS.favorites, []);
  if (!localStorage.getItem(KEYS.messages)) write(KEYS.messages, []);

  /* ---------- база ---------- */
  const DB = {
    products: () => read(KEYS.products, []),
    saveProducts: (list) => write(KEYS.products, list),
    product: (id) => DB.products().find((p) => p.id === id) || null,

    users: () => read(KEYS.users, []),
    saveUsers: (list) => write(KEYS.users, list),
    userById: (id) => DB.users().find((u) => u.id === id) || null,

    orders: () => read(KEYS.orders, []),
    saveOrders: (list) => write(KEYS.orders, list),

    cart: () => read(KEYS.cart, []),
    saveCart: (list) => write(KEYS.cart, list),
    cartItems: () => {
      const products = DB.products();
      return DB.cart()
        .map((it) => {
          const product = products.find((p) => p.id === it.id);
          return product ? { product: product, qty: it.qty } : null;
        })
        .filter(Boolean);
    },
    cartCount: () => DB.cart().reduce((s, i) => s + i.qty, 0),
    cartSubtotal: () => DB.cartItems().reduce((s, i) => s + i.product.price * i.qty, 0),

    favorites: () => read(KEYS.favorites, []),
    saveFavorites: (list) => write(KEYS.favorites, list),

    messages: () => read(KEYS.messages, []),
    saveMessages: (list) => write(KEYS.messages, list),

    currentUser: () => {
      const session = read(KEYS.session, null);
      if (!session || !session.userId) return null;
      return DB.userById(session.userId);
    },

    login: (email, password) => {
      const user = DB.users().find(
        (u) => u.email.toLowerCase() === String(email).trim().toLowerCase() &&
          u.password === password
      );
      if (!user) return { ok: false, error: 'Неверный email или пароль' };
      write(KEYS.session, { userId: user.id });
      return { ok: true, user: user };
    },

    register: (data) => {
      const users = DB.users();
      if (users.some((u) => u.email.toLowerCase() === data.email.toLowerCase())) {
        return { ok: false, error: 'Пользователь с таким email уже зарегистрирован' };
      }
      const user = {
        id: 'u_' + Date.now().toString(36),
        name: data.name,
        email: data.email,
        phone: data.phone || '',
        password: data.password,
        role: 'user',
        createdAt: new Date().toISOString()
      };
      users.push(user);
      DB.saveUsers(users);
      write(KEYS.session, { userId: user.id });
      return { ok: true, user: user };
    },

    logout: () => localStorage.removeItem(KEYS.session),

    saveUser: (user) => {
      const users = DB.users();
      const index = users.findIndex((u) => u.id === user.id);
      if (index >= 0) users[index] = user;
      DB.saveUsers(users);
    },

    addToCart: (id, qty) => {
      qty = Math.max(1, parseInt(qty, 10) || 1);
      const cart = DB.cart();
      const found = cart.find((i) => i.id === id);
      if (found) found.qty = Math.min(found.qty + qty, 99);
      else cart.push({ id: id, qty: Math.min(qty, 99) });
      DB.saveCart(cart);
      emit('cart');
    },

    setCartQty: (id, qty) => {
      let cart = DB.cart();
      if (qty <= 0) {
        cart = cart.filter((i) => i.id !== id);
      } else {
        const found = cart.find((i) => i.id === id);
        if (found) found.qty = Math.min(qty, 99);
      }
      DB.saveCart(cart);
      emit('cart');
    },

    removeFromCart: (id) => {
      DB.saveCart(DB.cart().filter((i) => i.id !== id));
      emit('cart');
    },

    clearCart: () => {
      DB.saveCart([]);
      emit('cart');
    },

    toggleFavorite: (id) => {
      const favs = DB.favorites();
      const index = favs.indexOf(id);
      if (index >= 0) favs.splice(index, 1);
      else favs.push(id);
      DB.saveFavorites(favs);
      emit('fav');
      return index < 0;
    },

    createOrder: (payload) => {
      const orders = DB.orders();
      const maxNumber = orders.reduce((max, o) => {
        const n = parseInt(String(o.id).replace(/\D/g, ''), 10);
        return isNaN(n) ? max : Math.max(max, n);
      }, 10497);
      const id = 'NV-' + (maxNumber + 1);
      const order = Object.assign({
        id: id,
        userId: DB.currentUser() ? DB.currentUser().id : null,
        status: 'Новый',
        createdAt: new Date().toISOString()
      }, payload);
      orders.unshift(order);
      DB.saveOrders(orders);
      return order;
    },

    updateOrderStatus: (id, status) => {
      const orders = DB.orders();
      const order = orders.find((o) => o.id === id);
      if (order) {
        order.status = status;
        DB.saveOrders(orders);
        emit('orders');
      }
    }
  };

  /* ---------- утилиты ---------- */
  const formatPrice = (value) => {
    const n = Math.round(Number(value) || 0);
    return n.toLocaleString('ru-RU').replace(/\u00A0/g, ' ') + ' ₽';
  };

  const plural = (n, forms) => {
    const abs = Math.abs(n) % 100;
    const last = abs % 10;
    if (abs > 10 && abs < 20) return forms[2];
    if (last > 1 && last < 5) return forms[1];
    if (last === 1) return forms[0];
    return forms[2];
  };

  const formatDate = (iso) => {
    const date = new Date(iso);
    if (isNaN(date.getTime())) return '';
    return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  const formatDateTime = (iso) => {
    const date = new Date(iso);
    if (isNaN(date.getTime())) return '';
    return date.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' }) +
      ', ' + date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  };

  const initials = (name) => String(name || '')
    .trim().split(/\s+/).slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('') || 'N';

  const escapeHtml = (str) => String(str == null ? '' : str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  const discountPercent = (product) => {
    if (!product.oldPrice || product.oldPrice <= product.price) return 0;
    return Math.round((1 - product.price / product.oldPrice) * 100);
  };

  const badgeClass = (badge) => {
    if (!badge) return '';
    if (badge === 'Хит') return 'is-hit';
    if (badge === 'Новинка') return 'is-new';
    return 'is-sale';
  };

  const statusClass = (status) => ({
    'Новый': 'is-new',
    'В сборке': 'is-progress',
    'Передан в доставку': 'is-shipping',
    'Доставлен': 'is-done',
    'Отменён': 'is-cancel'
  })[status] || '';

  const deliveryCost = (subtotal, discount, method) => {
    if (method === 'pickup') return 0;
    return subtotal - discount >= 5000 ? 0 : 390;
  };

  global.App = Object.assign(global.App || {}, {
    KEYS: KEYS,
    DB: DB,
    formatPrice: formatPrice,
    plural: plural,
    formatDate: formatDate,
    formatDateTime: formatDateTime,
    initials: initials,
    escapeHtml: escapeHtml,
    discountPercent: discountPercent,
    badgeClass: badgeClass,
    statusClass: statusClass,
    deliveryCost: deliveryCost,
    emit: emit
  });
})(window);
