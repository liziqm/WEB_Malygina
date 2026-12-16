// Переключение флажка "Избранное" (вкл / выкл)
document.querySelectorAll('.bookmark-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const isSaved = btn.classList.toggle('is-saved');
    btn.setAttribute('aria-pressed', String(isSaved));
    btn.setAttribute(
      'aria-label',
      isSaved ? 'Убрать из сохраненных' : 'Добавить в сохраненные'
    );
  });
});

// Основные элементы каталога
const allCards = document.querySelectorAll('.movie-card');
const emptyMessage = document.querySelector('.catalog-empty');
const loadMoreBtn = document.querySelector('.load-more-btn');
const loadMoreLabel = loadMoreBtn?.querySelector('.load-more-btn__label');
const extraCards = document.querySelectorAll('.is-extra-row');
const loadMoreWrappers = document.querySelectorAll('.catalog-load-more');

// Элементы поиска
const searchInput = document.getElementById('search-input');
const searchBtn = document.querySelector('.search-box__btn');
let activeSearchQuery = '';

// Элементы модального окна фильтров
const filterOpenBtn = document.querySelector('.filter-btn');
const filterModal = document.getElementById('filter-modal');
const filterCloseEls = document.querySelectorAll('[data-close-modal]');
const filterGroupToggles = document.querySelectorAll('.filter-group__toggle');
const filterCheckboxes = document.querySelectorAll('.filter-check input[type="checkbox"]');
const filterResetBtn = document.querySelector('.filter-modal__reset');

function setLoadMoreVisibility(isVisible) {
  loadMoreWrappers.forEach((wrapper) => {
    wrapper.hidden = !isVisible;
  });
}

function resetLoadMoreState() {
  extraCards.forEach((card) => {
    card.setAttribute('hidden', '');
  });
  if (loadMoreBtn) {
    loadMoreBtn.setAttribute('aria-expanded', 'false');
    loadMoreBtn.classList.remove('is-open');
  }
  if (loadMoreLabel) {
    loadMoreLabel.textContent = 'Показать ещё';
  }
  setLoadMoreVisibility(true);
}

// Сбор выбранных значений в фильтрах
function getSelectedFilters() {
  const selected = {
    mood: [],
    genre: [],
    decade: [],
  };

  filterCheckboxes.forEach((checkbox) => {
    if (checkbox.checked && selected[checkbox.name]) {
      selected[checkbox.name].push(checkbox.value.toLowerCase());
    }
  });

  return selected;
}

// Единая фильтрация карточек (поиск + выбранные квадратики в фильтрах)
function applyCatalogFilters() {
  const { mood, genre, decade } = getSelectedFilters();
  const hasFilters = mood.length > 0 || genre.length > 0 || decade.length > 0;
  const hasSearch = activeSearchQuery.length > 0;

  if (filterResetBtn) {
    filterResetBtn.hidden = !hasFilters;
  }

  // Если ни поиск, ни фильтры не активны — возвращаем стандартный вид (2 ряда + кнопка "Показать ещё")
  if (!hasFilters && !hasSearch) {
    resetLoadMoreState();
    allCards.forEach((card) => {
      if (card.classList.contains('is-extra-row')) {
        card.setAttribute('hidden', '');
      } else {
        card.removeAttribute('hidden');
      }
    });
    if (emptyMessage) emptyMessage.hidden = true;
    return;
  }

  let foundCount = 0;

  allCards.forEach((card) => {
    const title = card.querySelector('.movie-card__title')?.textContent.toLowerCase() || '';
    const cardMoods = (card.dataset.mood || '').toLowerCase().split(',');
    const cardGenres = (card.dataset.genre || '').toLowerCase().split(',');
    const cardDecade = (card.dataset.decade || '').toLowerCase();

    const matchesSearch = !hasSearch || title.includes(activeSearchQuery);
    const matchesMood = mood.length === 0 || mood.some((m) => cardMoods.includes(m));
    const matchesGenre = genre.length === 0 || genre.some((g) => cardGenres.includes(g));
    const matchesDecade = decade.length === 0 || decade.includes(cardDecade);

    if (matchesSearch && matchesMood && matchesGenre && matchesDecade) {
      card.removeAttribute('hidden');
      foundCount += 1;
    } else {
      card.setAttribute('hidden', '');
    }
  });

  if (emptyMessage) emptyMessage.hidden = foundCount > 0;
  setLoadMoreVisibility(false);
}

// Кнопка "Показать ещё"
loadMoreBtn?.addEventListener('click', () => {
  const isCurrentlyHidden = extraCards[0]?.hasAttribute('hidden');

  extraCards.forEach((card) => {
    if (isCurrentlyHidden) {
      card.removeAttribute('hidden');
    } else {
      card.setAttribute('hidden', '');
    }
  });

  loadMoreBtn.setAttribute('aria-expanded', String(isCurrentlyHidden));
  loadMoreBtn.classList.toggle('is-open', isCurrentlyHidden);
  if (loadMoreLabel) {
    loadMoreLabel.textContent = isCurrentlyHidden ? 'Скрыть' : 'Показать ещё';
  }
});

// Поиск по клику на лупу
function syncSearchButtonState() {
  const hasText = searchInput.value.trim().length > 0;
  searchBtn.disabled = !hasText;
  searchBtn.classList.toggle('is-active', hasText);
}

searchInput?.addEventListener('input', () => {
  syncSearchButtonState();

  if (searchInput.value.trim().length === 0) {
    activeSearchQuery = '';
    applyCatalogFilters();
  }
});

searchBtn?.addEventListener('click', () => {
  if (!searchBtn.disabled) {
    activeSearchQuery = searchInput.value.trim().toLowerCase();
    applyCatalogFilters();
  }
});

searchInput?.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && searchInput.value.trim().length > 0) {
    event.preventDefault();
    activeSearchQuery = searchInput.value.trim().toLowerCase();
    applyCatalogFilters();
  }
});

// Открытие и закрытие модального окна фильтров
function openFilterModal() {
  if (!filterModal) return;
  filterModal.hidden = false;
  filterOpenBtn?.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
}

function closeFilterModal() {
  if (!filterModal) return;
  filterModal.hidden = true;
  filterOpenBtn?.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}

filterOpenBtn?.addEventListener('click', openFilterModal);

filterCloseEls.forEach((el) => {
  el.addEventListener('click', closeFilterModal);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && filterModal && !filterModal.hidden) {
    closeFilterModal();
  }
});

// Раскрытие и сворачивание категорий (НАСТРОЕНИЕ / ЖАНР / ГОД)
filterGroupToggles.forEach((toggle) => {
  toggle.addEventListener('click', () => {
    const list = toggle.nextElementSibling;
    if (!list) return;

    const isExpanded = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!isExpanded));
    list.hidden = isExpanded;
  });
});

// Мгновенная фильтрация при выборе квадратиков
filterCheckboxes.forEach((checkbox) => {
  checkbox.addEventListener('change', applyCatalogFilters);
});

// Кнопка сброса всех фильтров
filterResetBtn?.addEventListener('click', () => {
  filterCheckboxes.forEach((checkbox) => {
    checkbox.checked = false;
  });
  applyCatalogFilters();
});