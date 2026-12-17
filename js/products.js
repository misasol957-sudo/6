/* ============================================================
   NOVA Store — категории и каталог товаров
   Товары — реальные бренды (Apple, Samsung, Xiaomi, MSI, Sony, JBL, Anker, Logitech)
   ============================================================ */
(function (global) {
  'use strict';

  const CATEGORY_META = {
    'Смартфоны':  { icon: 'phone',      colors: ['#6d5efc', '#3b9bff'] },
    'Ноутбуки':   { icon: 'laptop',     colors: ['#0ea5e9', '#14b8a6'] },
    'Наушники':  { icon: 'headphones', colors: ['#fb7185', '#f97316'] },
    'Умные часы': { icon: 'watch',      colors: ['#06b6d4', '#6366f1'] },
    'Аудио':      { icon: 'speaker',    colors: ['#f59e0b', '#ef4444'] },
    'Аксессуары': { icon: 'powerbank',  colors: ['#10b981', '#0ea5e9'] }
  }
  const CATEGORY_LIST = Object.keys(CATEGORY_META);

  const PRODUCTS = [
    {
      id: 'p1', title: 'Apple iPhone 15 Pro', category: 'Смартфоны',
      price: 109990, oldPrice: null, badge: 'Хит', rating: 4.8, reviews: 124,
      icon: 'phone', colors: ['#1f2937', '#4f46e5'], stock: 14, isNew: true,
      createdAt: '2026-11-18', image: 'img/products/p1.jfif',
      short: 'Титановый корпус, чип A17 Pro, камера 48 Мп и дисплей 120 Гц.',
      description: 'Apple iPhone 15 Pro — флагман с титановым корпусом, чипом A17 Pro, камерой 48 Мп и дисплеем 120 Гц.',
      specs: [
        ['Экран', '6,1″ OLED, 2556×1179, 120 Гц'],
        ['Процессор', 'A17 Pro, 6 ядер'],
        ['Память', '256 ГБ, 8 ГБ ОЗУ'],
        ['Камера', '48 + 12 Мп, фронтальная 12 Мп'],
        ['Батарея', '3339 мА·ч, до 26 часов'],
        ['Связь', '5G, Wi-Fi 6E, Bluetooth 5.3, NFC'],
        ['Защита', 'IP68']
      ]
    },
    {
      id: 'p2', title: 'Samsung Galaxy S24 Ultra', category: 'Смартфоны',
      price: 129990, oldPrice: null, badge: null, rating: 4.7, reviews: 98,
      icon: 'phone', colors: ['#0f172a', '#334155'], stock: 9, isNew: false,
      createdAt: '2026-12-01', image: 'img/products/p2.jfif',
      short: 'QHD+ дисплей 120 Гц, камера 200 Мп, чип Snapdragon 8 Gen 3.',
      description: 'Samsung Galaxy S24 Ultra — флагман с QHD+ дисплеем 120 Гц, камерой 200 Мп и чипом Snapdragon 8 Gen 3.',
      specs: [
        ['Экран', '6,8″ QHD+, 120 Гц'],
        ['Процессор', 'Snapdragon 8 Gen 3'],
        ['Память', '256 ГБ, 12 ГБ ОЗУ'],
        ['Камера', '200 + 50 Мп, фронтальная 12 Мп'],
        ['Батарея', '5000 мА·ч, зарядка 45 Вт'],
        ['Связь', '5G, Wi-Fi 6E, Bluetooth 5.3, NFC'],
        ['Защита', 'IP68']
      ]
    },
    {
      id: 'p3', title: 'Xiaomi 14 Ultra', category: 'Смартфоны',
      price: 99990, oldPrice: null, badge: null, rating: 4.6, reviews: 76,
      icon: 'phone', colors: ['#18181b', '#3f3f46'], stock: 12, isNew: false,
      createdAt: '2026-11-20', image: 'img/products/p3.jfif',
      short: 'Leica-оптика, Snapdragon 8 Gen 3, дисплей 120 Гц.',
      description: 'Xiaomi 14 Ultra — Leica-оптика, чип Snapdragon 8 Gen 3 и дисплей с частотой 120 Гц.',
      specs: [
        ['Экран', '6,73″ LTPO OLED, 120 Гц'],
        ['Процессор', 'Snapdragon 8 Gen 3'],
        ['Память', '512 ГБ, 16 ГБ ОЗУ'],
        ['Камера', '50 Мп Leica + 50 Мп ультраширокоугольная + 50 Мп телевик'],
        ['Батарея', '5300 мА·ч, зарядка 90 Вт'],
        ['Связь', '5G, Wi-Fi 6E, Bluetooth 5.4, NFC'],
        ['Защита', 'IP68']
      ]
    },
    {
      id: 'p4', title: 'MacBook Air 13 (M3)', category: 'Ноутбуки',
      price: 99990, oldPrice: null, badge: 'Хит', rating: 4.7, reviews: 58,
      icon: 'laptop', colors: ['#0ea5e9', '#14b8a6'], stock: 12, isNew: false,
      createdAt: '2026-11-10', image: 'img/products/p4.jfif',
      short: 'Алюминий, вес 1,24 кг, автономность до 18 часов.',
      description: 'MacBook Air 13 (M3) — ноутбук для работы и учёбы: алюминиевый корпус 15 мм, чип M3, экран 2.8K и автономность до 18 часов.',
      specs: [
        ['Экран', '13″ Liquid Retina, 2880×1800'],
        ['Процессор', 'Apple M3, 8 ядер'],
        ['Память', '16 ГБ ОЗУ, SSD 512 ГБ'],
        ['Автономность', 'до 18 часов'],
        ['Порты', '2×USB-C, USB-A, HDMI'],
        ['Вес', '1,24 кг'],
        ['ОС', 'macOS']
      ]
    },
    {
      id: 'p5', title: 'MSI Katana 15', category: 'Ноутбуки',
      price: 139990, oldPrice: null, badge: null, rating: 4.5, reviews: 34,
      icon: 'laptop', colors: ['#111827', '#4f46e5'], stock: 7, isNew: false,
      createdAt: '2026-12-05', image: 'img/products/p5.jfif',
      short: 'Ryzen 7, RTX 4070, экран 2.5K 165 Гц.',
      description: 'MSI Katana 15 — игровой ноутбук с процессором Ryzen 7, видеокартой RTX 4070 и экраном 2,5K 165 Гц.',
      specs: [
        ['Экран', '15,6″ QHD+, 165 Гц'],
        ['Процессор', 'AMD Ryzen 7 7735HX'],
        ['Графика', 'NVIDIA GeForce RTX 4070 8 ГБ'],
        ['Память', '16 ГБ ОЗУ, SSD 512 ГБ'],
        ['Вес', '2,2 кг'],
        ['Порты', '2×USB-C, 1×USB-A, HDMI, DisplayPort']
      ]
    },
    {
      id: 'p6', title: 'Sony WH-1000XM5', category: 'Наушники',
      price: 29990, oldPrice: 34990, badge: '−14%', rating: 4.8, reviews: 143,
      icon: 'headphones', colors: ['#0f172a', '#334155'], stock: 17, isNew: false,
      createdAt: '2026-10-20', image: 'img/products/p6.jfif',
      short: 'Активное шумоподавление, 30 часов автономности.',
      description: 'Sony WH-1000XM5 — наушники с двунаправленным активным шумоподавлением и до 30 часов работы.',
      specs: [
        ['Тип', 'накладные, беспроводные'],
        ['Шумоподавление', 'ANC, −35 дБ'],
        ['Автономность', 'до 30 часов'],
        ['Зарядка', 'USB-C, 3 мин = 3 часа'],
        ['Подключение', 'Bluetooth 5.3'],
        ['Вес', '250 г']
      ]
    },
    {
      id: 'p7', title: 'Apple AirPods Pro (2nd gen)', category: 'Наушники',
      price: 19990, oldPrice: null, badge: 'Хит', rating: 4.6, reviews: 210,
      icon: 'earbuds', colors: ['#1f2937', '#4f46e5'], stock: 34, isNew: false,
      createdAt: '2026-09-15', image: 'img/products/p7.jfif',
      short: 'H2, адаптивное ANC, пространственный звук.',
      description: 'Apple AirPods Pro (2nd gen) — наушники с шумоподавлением, пространственным звуком и регулированием громкости с помощью пульсации.',
      specs: [
        ['Тип', 'TWS, вкладыши'],
        ['Шумоподавление', 'адаптивное ANC'],
        ['Автономность', '6 часов + 30 часов с кейсом'],
        ['Зарядка', 'USB-C, Qi'],
        ['Подключение', 'Bluetooth 5.3'],
        ['Защита', 'IP54']
      ]
    },
    {
      id: 'p8', title: 'Samsung Galaxy Buds 2 Pro', category: 'Наушники',
      price: 9990, oldPrice: null, badge: null, rating: 4.4, reviews: 96,
      icon: 'earbuds', colors: ['#312e81', '#4f46e5'], stock: 45, isNew: false,
      createdAt: '2026-08-25', image: 'img/products/p8.jfif',
      short: 'ANC, Hi-Fi звук, 24 часа с кейсом.',
      description: 'Samsung Galaxy Buds 2 Pro — наушники с активным шумоподавлением, Hi-Fi звуком и до 24 часов работы с кейсом.',
      specs: [
        ['Тип', 'TWS, вкладыши'],
        ['Шумоподавление', 'адаптивное ANC'],
        ['Автономность', '6 часов + 18 часов с кейсом'],
        ['Зарядка', 'USB-C, wireless'],
        ['Подключение', 'Bluetooth 5.3'],
        ['Защита', 'IP57']
      ]
    },
    {
      id: 'p9', title: 'JBL Charge 5', category: 'Аудио',
      price: 14990, oldPrice: null, badge: null, rating: 4.5, reviews: 64,
      icon: 'speaker', colors: ['#1e293b', '#475569'], stock: 21, isNew: false,
      createdAt: '2026-07-30', image: 'img/products/p9.jfif',
      short: 'Портативная колонка 360° с IP67, 24 часа.',
      description: 'JBL Charge 5 — портативная колонка с звуком 360°, защитой IP67 и до 24 часов автономности.',
      specs: [
        ['Мощность', '30 Вт'],
        ['Звук', '360°, два динамика'],
        ['Автономность', 'до 24 часов'],
        ['Защита', 'IP67'],
        ['Подключение', 'Bluetooth 5.3, AUX, TWS'],
        ['Зарядка', 'USB-C']
      ]
    },
    {
      id: 'p10', title: 'Apple Watch Series 9', category: 'Умные часы',
      price: 34990, oldPrice: null, badge: 'Новинка', rating: 4.7, reviews: 88,
      icon: 'watch', colors: ['#0f172a', '#334155'], stock: 15, isNew: true,
      createdAt: '2026-12-10', image: 'img/products/p10.jfif',
      short: 'S9, ECG, GPS, автономность до 18 часов.',
      description: 'Apple Watch Series 9 — умные часы с чипом S9, датчиками ЭКГ и GPS, автономностью до 18 часов.',
      specs: [
        ['Экран', '1,57″ LTPO OLED, 502×502'],
        ['Датчики', 'пульс, ЭКG, температура, азот'],
        ['GPS', 'встроенный'],
        ['Автономность', 'до 18 часов'],
        ['Защита', '5 ATM'],
        ['Совместимость', 'iOS 16+']
      ]
    },
    {
      id: 'p11', title: 'Xiaomi Smart Band 8', category: 'Умные часы',
      price: 3990, oldPrice: null, badge: null, rating: 4.3, reviews: 156,
      icon: 'band', colors: ['#0ea5e9', '#14b8a6'], stock: 52, isNew: false,
      createdAt: '2026-06-20', image: 'img/products/p11.jfif',
      short: 'AMOLED, 14 дней автономности, GPS.',
      description: 'Xiaomi Smart Band 8 — легкий браслет с AMOLED-экраном, GPS и до 14 дней автономности.',
      specs: [
        ['Экран', '1,62″ AMOLED'],
        ['Датчики', 'пульс, SpO₂, сон, стресс'],
        ['GPS', 'встроенный'],
        ['Автономность', 'до 14 дней'],
        ['Защита', '5 ATM'],
        ['Вес', '24 г']
      ]
    },
    {
      id: 'p16', title: 'Samsung Galaxy Watch 6', category: 'Умные часы',
      price: 24990, oldPrice: null, badge: null, rating: 4.5, reviews: 45,
      icon: 'watch', colors: ['#334155', '#64748b'], stock: 18, isNew: false,
      createdAt: '2026-05-15', image: 'img/products/p16.jfif',
      short: 'AMOLED, GPS, 40 часов автономности.',
      description: 'Samsung Galaxy Watch 6 — умные часы с AMOLED-экраном, GPS и до 40 часов автономности.',
      specs: [
        ['Экран', '1,43″ AMOLED'],
        ['GPS', 'встроенный'],
        ['Автономность', 'до 40 часов'],
        ['Защита', '5 ATM'],
        ['Совместимость', 'Android, Wear OS']
      ]
    },
    {
      id: 'p12', title: 'Anker 737 Power Bank', category: 'Аксессуары',
      price: 9990, oldPrice: null, badge: null, rating: 4.8, reviews: 95,
      icon: 'powerbank', colors: ['#111827', '#374151'], stock: 63, isNew: false,
      createdAt: '2026-04-10', image: 'img/products/p12.jfif',
      short: '24 000 мА·ч, 140 Вт, 3 порта.',
      description: 'Anker 737 Power Bank — мощный аккумулятор на 24 000 мА·ч с мощностью 140 Вт и тремя портами.',
      specs: [
        ['Ёмкость', '24 000 мА·ч'],
        ['Мощность', '140 Вт'],
        ['Порты', '2×USB-C, USB-A'],
        ['Вес', '560 г']
      ]
    },
    {
      id: 'p13', title: 'UGREEN USB-C Cable', category: 'Аксессуары',
      price: 1490, oldPrice: null, badge: null, rating: 4.4, reviews: 88,
      icon: 'plug', colors: ['#0ea5e9', '#14b8a6'], stock: 120, isNew: false,
      createdAt: '2026-02-15', image: 'img/products/p13.jfif',
      short: '100 Вт, длина 1,5 м, нейлон.',
      description: 'UGREEN USB-C Cable — кабель на 1,5 м с мощностью 100 Вт и нейлоновой оплёткой.',
      specs: [
        ['Разъёмы', 'USB-C — USB-C'],
        ['Мощность', '100 Вт'],
        ['Длина', '1,5 м'],
        ['Оплётка', 'нейлон'],
        ['Скорость данных', '480 Мбит/с']
      ]
    },
    {
      id: 'p14', title: 'Logitech MX Master 3S', category: 'Аксессуары',
      price: 9990, oldPrice: null, badge: 'Хит', rating: 4.7, reviews: 77,
      icon: 'mouse', colors: ['#111827', '#4f46e5'], stock: 39, isNew: false,
      createdAt: '2026-03-22', image: 'img/products/p14.jfif',
      short: '26 000 DPI, 70 дней автономности.',
      description: 'Logitech MX Master 3S — беспроводная мышь с сенсором до 26 000 DPI и до 70 дней автономности.',
      specs: [
        ['Сенсор', '26 000 DPI'],
        ['Подключение', 'Bluetooth 5.2, 2,4 Гц (Unifying)'],
        ['Автономность', 'до 70 дней'],
        ['Кнопки', '6 программируемых'],
        ['Вес', '89 г']
      ]
    },
    {
      id: 'p15', title: 'Samsung 27 inch 4K Monitor', category: 'Аксессуары',
      price: 34990, oldPrice: null, badge: null, rating: 4.5, reviews: 39,
      icon: 'laptop', colors: ['#1e293b', '#475569'], stock: 11, isNew: false,
      createdAt: '2026-01-30', image: 'img/products/p15.jfif',
      short: '27″ 4K, 75 Гц, HDR10.',
      description: 'Samsung 27 дюймовый монитор 4K с частотой 75 Гц и HDR10.',
      specs: [
        ['Разрешение', '3840×2160'],
        ['Частота', '75 Гц'],
        ['HDR', 'HDR10'],
        ['Питание', 'кабель DVI/HDMI/DP'],
        ['Вес', '4,3 кг']
      ]
    }
  ];

  global.ShopData = Object.assign(global.ShopData || {}, {
    CATEGORY_META: CATEGORY_META,
    CATEGORY_LIST: CATEGORY_LIST,
    PRODUCTS: PRODUCTS
  });
})(window);
