/* ============================================================
   NOVA Store — демо-пользователи и заказы
   ============================================================ */
(function (global) {
  'use strict';

  const USERS = [
    {
      id: 'u_admin', name: 'Администратор', email: 'admin@nova.ru',
      phone: '+7 (900) 000-00-01', password: 'admin123', role: 'admin',
      createdAt: '2026-01-10'
    },
    {
      id: 'u_demo', name: 'Иван Петров', email: 'user@nova.ru',
      phone: '+7 (912) 345-67-89', password: 'user123', role: 'user',
      createdAt: '2026-10-02'
    },
    {
      id: 'u_anna', name: 'Анна Смирнова', email: 'anna@example.com',
      phone: '+7 (921) 555-12-34', password: 'anna1234', role: 'user',
      createdAt: '2026-11-15'
    }
  ];

  const ORDER_STATUSES = ['Новый', 'В сборке', 'Передан в доставку', 'Доставлен', 'Отменён'];

  const PAYMENT_LABELS = {
    card: 'Картой онлайн',
    sbp: 'СБП',
    cash: 'При получении'
  };

  const DELIVERY_LABELS = {
    courier: 'Курьером',
    pickup: 'Самовывоз'
  };

  const PALETTE = [
    { name: 'Индиго', colors: ['#5b4bff', '#3b9bff'] },
    { name: 'Океан', colors: ['#0ea5e9', '#14b8a6'] },
    { name: 'Закат', colors: ['#fb7185', '#f97316'] },
    { name: 'Коралл', colors: ['#ff7a59', '#ff3d71'] },
    { name: 'Лагуна', colors: ['#06b6d4', '#6366f1'] },
    { name: 'Мята', colors: ['#10b981', '#0ea5e9'] },
    { name: 'Янтарь', colors: ['#f59e0b', '#ef4444'] },
    { name: 'Неон', colors: ['#8b5cf6', '#ec4899'] },
    { name: 'Графит', colors: ['#111827', '#4f46e5'] },
    { name: 'Роза', colors: ['#ec4899', '#8b5cf6'] }
  ];

  function createSeedOrders(products) {
    const find = (id) => products.find((p) => p.id === id);
    const make = (id, userId, lines, status, payment, customer, createdAt, promo) => {
      const items = lines.map(([pid, qty]) => {
        const p = find(pid);
        return {
          productId: p.id, title: p.title, icon: p.icon, image: p.image,
          colors: p.colors, price: p.price, qty: qty
        };
      });
      const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
      const discount = Math.round(subtotal * (promo || 0));
      const delivery = subtotal - discount >= 5000 ? 0 : 390;
      return {
        id: id, userId: userId, items: items,
        subtotal: subtotal, discount: discount, delivery: delivery,
        total: subtotal - discount + delivery,
        status: status, payment: payment,
        deliveryMethod: 'courier',
        customer: customer, createdAt: createdAt
      };
    };

    const ivan = { name: 'Иван Петров', phone: '+7 (912) 345-67-89', email: 'user@nova.ru', address: 'г. Москва, ул. Тверская, д. 12, кв. 45' };
    const anna = { name: 'Анна Смирнова', phone: '+7 (921) 555-12-34', email: 'anna@example.com', address: 'г. Санкт-Петербург, Невский пр-т, д. 28, кв. 7' };
    const dmitry = { name: 'Дмитрий Орлов', phone: '+7 (903) 777-45-12', email: 'd.orlov@example.com', address: 'г. Казань, ул. Баумана, д. 5, кв. 18' };

    return [
      make('NV-10478', 'u_anna', [['p9', 1], ['p14', 2]], 'Доставлен', 'card', anna, '2026-11-12T10:15:00'),
      make('NV-10482', 'u_demo', [['p1', 1]], 'Доставлен', 'card', ivan, '2026-11-28T14:20:00'),
      make('NV-10491', 'u_demo', [['p7', 1], ['p12', 1]], 'Доставлен', 'sbp', ivan, '2026-12-03T09:40:00'),
      make('NV-10495', 'u_anna', [['p4', 1]], 'В сборке', 'card', anna, '2026-12-10T16:05:00'),
      make('NV-10496', null, [['p6', 1]], 'Новый', 'cash', dmitry, '2026-12-15T11:30:00'),
      make('NV-10497', 'u_anna', [['p11', 1], ['p13', 1]], 'Новый', 'card', anna, '2026-12-16T19:12:00', 0.1)
    ];
  }

  global.ShopData = Object.assign(global.ShopData || {}, {
    USERS: USERS,
    ORDER_STATUSES: ORDER_STATUSES,
    PAYMENT_LABELS: PAYMENT_LABELS,
    DELIVERY_LABELS: DELIVERY_LABELS,
    PALETTE: PALETTE,
    createSeedOrders: createSeedOrders
  });
})(window);
