/* NOVA Store — каталог: фильтры, поиск, сортировка */
(function () {
  'use strict';

  const App = window.App;
  const { icon } = window.ShopIcons;
  const D = window.ShopData;
  const esc = App.escapeHtml;

  const state = {
    q: '',
    cat: '',
    min: null,
    max: null,
    sale: false,
    isNew: false,
    fav: false,
    sort: 'popular'
  };

  const $ = (id) => document.getElementById(id);
  const els = {};

  const SORTS = {
    'popular': (a, b) => b.reviews - a.reviews,
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    'rating': (a, b) => b.rating - a.rating,
    'new': (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  };

  function readQuery() {
    const params = new URLSearchParams(location.search);
    state.q = (params.get('q') || '').trim();
    const cat = params.get('cat');
    if (cat && D.CATEGORY_LIST.indexOf(cat) >= 0) state.cat = cat;
    if (params.get('fav') === '1') state.fav = true;
    if (params.get('sale') === '1') state.sale = true;
    if (params.get('new') === '1') state.isNew = true;
    const sort = params.get('sort');
    if (sort && SORTS[sort]) state.sort = sort;
  }

  function renderCategoryFilters() {
    const products = App.DB.products();
    const all = products.length;
    const items = [{ value: '', label: 'Все товары', count: all }].concat(
      D.CATEGORY_LIST.map((cat) => ({
        value: cat,
        label: cat,
        count: products.filter((p) => p.category === cat).length
      }))
    );
    els.catFilters.innerHTML = items.map((it) => `
      <label class="filter-radio ${state.cat === it.value ? 'is-active' : ''}">
        <input type="radio" name="cat" value="${esc(it.value)}" ${state.cat === it.value ? 'checked' : ''}>
        <span>${esc(it.label)}</span>
        <small>${it.count}</small>
      </label>`).join('');
  }

  function syncControls() {
    els.priceMin.value = state.min != null ? state.min : '';
    els.priceMax.value = state.max != null ? state.max : '';
    els.onlySale.checked = state.sale;
    els.onlyNew.checked = state.isNew;
    els.onlyFav.checked = state.fav;
    els.sortSelect.value = state.sort;
  }

  function readPriceInputs() {
    const min = parseInt(els.priceMin.value, 10);
    const max = parseInt(els.priceMax.value, 10);
    state.min = isNaN(min) || min < 0 ? null : min;
    state.max = isNaN(max) || max < 0 ? null : max;
  }

  function activeFilterCount() {
    let count = 0;
    if (state.cat) count++;
    if (state.min != null || state.max != null) count++;
    if (state.sale) count++;
    if (state.isNew) count++;
    if (state.fav) count++;
    return count;
  }

  function renderHead() {
    let title = 'Каталог товаров';
    let sub = 'Техника и гаджеты для работы, учёбы и отдыха';
    let crumb = 'Каталог';

    if (state.q) {
      title = 'Результаты поиска';
      sub = 'По запросу «' + state.q + '»';
      crumb = 'Поиск';
    } else if (state.cat) {
      title = state.cat;
      sub = 'Все товары категории «' + state.cat + '»';
      crumb = state.cat;
    } else if (state.fav && !state.sale && !state.isNew) {
      title = 'Избранное';
      sub = 'Товары, которые вы добавили в избранное';
      crumb = 'Избранное';
    } else if (state.sale && !state.isNew) {
      title = 'Товары со скидкой';
      sub = 'Лучшие предложения недели с выгодой до 30%';
      crumb = 'Скидки';
    } else if (state.isNew) {
      title = 'Новинки';
      sub = 'Свежие поступления каталога NOVA';
      crumb = 'Новинки';
    }

    els.catalogTitle.textContent = title;
    els.catalogSubtitle.textContent = sub;
    els.crumbCurrent.textContent = crumb;
    document.title = title + ' — NOVA';
    const mq = $('mobileSearchInput');
    if (mq && mq.value !== state.q) mq.value = state.q;
  }

  function renderChips() {
    const chips = [];
    if (state.q) chips.push({ key: 'q', label: 'Поиск: ' + state.q });
    if (state.cat) chips.push({ key: 'cat', label: state.cat });
    if (state.min != null) chips.push({ key: 'min', label: 'Цена от ' + App.formatPrice(state.min) });
    if (state.max != null) chips.push({ key: 'max', label: 'Цена до ' + App.formatPrice(state.max) });
    if (state.sale) chips.push({ key: 'sale', label: 'Со скидкой' });
    if (state.isNew) chips.push({ key: 'isNew', label: 'Новинки' });
    if (state.fav) chips.push({ key: 'fav', label: 'В избранном' });

    els.activeChips.innerHTML = chips.length === 0 ? '' : chips.map((chip) => `
      <span class="chip">${esc(chip.label)}
        <button type="button" data-chip="${chip.key}" aria-label="Убрать фильтр ${esc(chip.label)}">${icon('close', 13)}</button>
      </span>`).join('');
  }

  function resetFilterKey(key) {
    if (key === 'cat') state.cat = '';
    else if (key === 'min') state.min = null;
    else if (key === 'max') state.max = null;
    else if (key === 'sale') state.sale = false;
    else if (key === 'isNew') state.isNew = false;
    else if (key === 'fav') state.fav = false;
    else if (key === 'q') state.q = '';
  }

  function getFiltered() {
    const products = App.DB.products();
    const favs = App.DB.favorites();
    const q = state.q.toLowerCase();

    const list = products.filter((p) => {
      if (state.cat && p.category !== state.cat) return false;
      if (state.min != null && p.price < state.min) return false;
      if (state.max != null && p.price > state.max) return false;
      if (state.sale && !(p.oldPrice && p.oldPrice > p.price)) return false;
      if (state.isNew && !p.isNew) return false;
      if (state.fav && favs.indexOf(p.id) < 0) return false;
      if (q) {
        const haystack = (p.title + ' ' + p.category + ' ' + p.short + ' ' + p.description).toLowerCase();
        if (haystack.indexOf(q) < 0) return false;
      }
      return true;
    });

    return list.sort(SORTS[state.sort] || SORTS.popular);
  }

  function renderGrid() {
    const list = getFiltered();
    const count = list.length;
    els.resultCount.textContent = 'Найдено ' + count + ' ' + App.plural(count, ['товар', 'товара', 'товаров']);
    els.catalogGrid.innerHTML = list.map((p) => App.productCard(p)).join('');
    els.catalogGrid.hidden = count === 0;
    els.catalogEmpty.hidden = count !== 0;
    const badge = $('filterCountBadge');
    if (badge) {
      const n = activeFilterCount();
      badge.textContent = n > 0 ? ' · ' + n : '';
    }
  }

  function render() {
    renderCategoryFilters();
    syncControls();
    renderHead();
    renderChips();
    renderGrid();
    App.updateCounts();
  }

  /* ---------- мобильная панель фильтров ---------- */
  function openFilters() {
    els.filters.classList.add('is-open');
    els.filtersBackdrop.hidden = false;
    App.syncLock();
  }

  function closeFilters() {
    els.filters.classList.remove('is-open');
    els.filtersBackdrop.hidden = true;
    App.syncLock();
  }

  function applyFromControls() {
    readPriceInputs();
    render();
  }

  function bind() {
    els.catFilters.addEventListener('change', (event) => {
      if (event.target.name === 'cat') {
        state.cat = event.target.value;
        render();
      }
    });

    [els.onlySale, els.onlyNew, els.onlyFav].forEach((input) => {
      input.addEventListener('change', () => {
        state.sale = els.onlySale.checked;
        state.isNew = els.onlyNew.checked;
        state.fav = els.onlyFav.checked;
        render();
      });
    });

    [els.priceMin, els.priceMax].forEach((input) => {
      input.addEventListener('change', () => {
        readPriceInputs();
        render();
      });
    });

    els.sortSelect.addEventListener('change', () => {
      state.sort = els.sortSelect.value;
      renderGrid();
    });

    $('applyFilters').addEventListener('click', () => {
      applyFromControls();
      closeFilters();
    });

    const resetAll = () => {
      state.q = '';
      state.cat = '';
      state.min = null;
      state.max = null;
      state.sale = false;
      state.isNew = false;
      state.fav = false;
      state.sort = 'popular';
      render();
    };
    $('resetFilters').addEventListener('click', resetAll);
    $('emptyReset').addEventListener('click', () => {
      resetAll();
      closeFilters();
    });

    $('openFilters').addEventListener('click', openFilters);
    $('closeFilters').addEventListener('click', closeFilters);
    els.filtersBackdrop.addEventListener('click', closeFilters);

    els.activeChips.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-chip]');
      if (!btn) return;
      resetFilterKey(btn.dataset.chip);
      render();
    });

    $('mobileSearchInput').addEventListener('change', (event) => {
      state.q = event.target.value.trim();
      render();
    });

    window.addEventListener('nova:fav', () => {
      if (state.fav) render();
    });
  }

  function init() {
    els.catFilters = $('catFilters');
    els.priceMin = $('priceMin');
    els.priceMax = $('priceMax');
    els.onlySale = $('onlySale');
    els.onlyNew = $('onlyNew');
    els.onlyFav = $('onlyFav');
    els.sortSelect = $('sortSelect');
    els.catalogTitle = $('catalogTitle');
    els.catalogSubtitle = $('catalogSubtitle');
    els.crumbCurrent = $('crumbCurrent');
    els.resultCount = $('resultCount');
    els.activeChips = $('activeChips');
    els.catalogGrid = $('catalogGrid');
    els.catalogEmpty = $('catalogEmpty');
    els.filters = $('filters');
    els.filtersBackdrop = $('filtersBackdrop');

    readQuery();
    bind();
    render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
