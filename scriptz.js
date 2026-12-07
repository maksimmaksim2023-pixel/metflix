// === 1. НАСТРОЙКИ ===
let KP_API_KEY = '';
const API_BASE = '/api';

async function loadAppConfig() {
  try {
    const res = await fetch(`${API_BASE}/config`);
    if (res.ok) {
      const cfg = await res.json();
      KP_API_KEY = cfg.kp_api_key || '';
    }
  } catch (e) {
    console.warn('Не удалось загрузить конфигурацию с сервера', e);
  }
}

const POSTER_FALLBACK_SVG = "data:image/svg+xml;utf8," + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="450" viewBox="0 0 300 450">' +
  '<rect width="300" height="450" fill="#131f30"/>' +
  '<text x="50%" y="48%" dominant-baseline="middle" text-anchor="middle" fill="#60a5fa" font-family="Arial, sans-serif" font-size="22" font-weight="bold">METFLIX</text>' +
  '<text x="50%" y="55%" dominant-baseline="middle" text-anchor="middle" fill="#94a3b8" font-family="Arial, sans-serif" font-size="13">Постер недоступен</text>' +
  '</svg>'
);

// База описаний для релизов каталога, у которых в KP API пустое поле description
const CATALOG_DESCRIPTIONS = {
  'хормейстер': {
    orig: 'Sbormistr',
    countries: 'Чехия, Словакия',
    director: 'Ондржей Провазник',
    actors: 'Катержина Фалброва, Юрай Лой, Майя Остишевская',
    desc: 'Прага, начало 1990-х годов. Тринадцатилетняя Каролина мечтает попасть в престижный девичий хор, которым руководит харизматичный и требовательный дирижёр Маха. Оказавшись в закрытом мире жёсткой конкуренции и зарубежных гастролей, юная певица постепенно начинает понимать, какую цену приходится платить за место солистки и особое внимание наставника.'
  },
  'игра в соблазнение': {
    orig: 'Juego de seducción',
    countries: 'Мексика',
    director: 'Гонсало Тобал',
    actors: 'Диего Бонета, Марта Игареда, Алехандро Спейтцер',
    desc: 'Харизматичный аферист Себастьян зарабатывает на жизнь тем, что соблазняет состоятельных женщин и выманивает у них крупные суммы. Всё меняется, когда он встречает загадочную и опасную Каролину: очередная тщательно спланированная афера превращается в смертельную психологическую игру, где непонятно, кто охотник, а кто жертва.'
  },
  'пацаны из сими-вэлли': {
    orig: 'The Real Bros of Simi Valley',
    countries: 'США',
    director: 'Джимми Татро',
    actors: 'Джимми Татро, Ник Коллети, Коди Ко, Таннер Петрулла',
    desc: 'Комедийное мокьюментари о компании инфантильных друзей из калифорнийского пригорода Сими-Вэлли. Окончив школу много лет назад, парни до сих пор живут тусовками, пытаются доказать друг другу свою крутость, строят нелепые бизнес-планы и попадают в абсурдные ситуации.'
  },
  'растопи моё сердце в это рождество': {
    orig: 'Melt My Heart This Christmas',
    countries: 'США, Канада',
    director: 'Джулия Хатчинсон',
    actors: 'Лора Вандервурт, Стивен Хасар, Дженнифер Уэстфелдт',
    desc: 'Талантливая художница по стеклу Холли получает шанс представить свои работы на главной рождеской ярмарке города. Помогать ей с организацией павильона вызывается Джек — прагматичный менеджер, который поначалу не верит в праздничную магию, но совместная работа сближает их сильнее, чем они ожидали.'
  },
  'растопи мое сердце в рождество': {
    orig: 'Melt My Heart This Christmas',
    countries: 'США, Канада',
    director: 'Джулия Хатчинсон',
    actors: 'Лора Вандервурт, Стивен Хасар, Дженнифер Уэстфелдт',
    desc: 'Талантливая художница по стеклу Холли получает шанс представить свои работы на главной рождественской ярмарке города. Помогать ей с организацией павильона вызывается Джек — прагматичный менеджер, который поначалу не верит в праздничную магию, но совместная работа сближает их сильнее, чем они ожидали.'
  },
  'уличный боец': {
    orig: 'Street Fighter',
    countries: 'США, Япония',
    director: 'Китао Сакурай',
    actors: 'Эндрю Кодзи, Ноа Сентинео, Джейсон Момоа, Каллина Лян',
    desc: 'Новая экранизация культовой серии файтингов. Мастера боевых искусств Рю и Кен оказываются втянуты в подпольный мировой турнир, организованный безжалостным генералом М. Байсоном, чья преступная империя «Шадалу» угрожает глобальной безопасности.'
  },
  'сердце зверя': {
    orig: 'Heart of the Beast',
    countries: 'США',
    director: 'Дэвид Эйр',
    actors: 'Брэд Питт, Дж.К. Симмонс',
    desc: 'Бывший боец спецподразделения и его верный отставной служебный пёс оказываются отрезанными от цивилизации после авиакатастрофы в суровой глуши Аляски. Чтобы выжить и добраться до людей, им предстоит пройти сотни километров сквозь ледяную тайгу и дикую природу.'
  },
  'человек-паук: новый день': {
    orig: 'Spider-Man: Brand New Day',
    countries: 'США',
    director: 'Дестин Дэниел Креттон',
    actors: 'Том Холланд, Зендея, Сэди Синк',
    desc: 'После того как весь мир забыл, кто скрывается под маской Человека-паука, Питер Паркер пытается начать жизнь с чистого листа в Нью-Йорке. Однако появление нового криминального синдиката заставляет его снова выйти на улицы и столкнуться с врагами, к которым он не был готов.'
  },
  'обитель зла': {
    orig: 'Resident Evil',
    countries: 'США, Германия',
    director: 'Зак Креггер',
    actors: 'Остин Абрамс, Пол Уолтер Хаузер',
    desc: 'Мрачный научно-фантастический хоррор по мотивам знаменитой игровой вселенной. Курьер, доставляющий секретную посылку в отдалённую больницу Раккун-Сити, оказывается в эпицентре вспышки мутагенного вируса, превращающего людей в кровожадных существ.'
  }
};

function resolvePosterUrl(poster, title = '') {
  if (poster && (poster.startsWith('http://') || poster.startsWith('https://') || poster.startsWith('data:'))) {
    return poster;
  }
  const cached = getKpCache()[(title || '').toLowerCase()];
  if (cached?.posterUrlPreview || cached?.posterUrl) {
    return cached.posterUrlPreview || cached.posterUrl;
  }
  return POSTER_FALLBACK_SVG;
}

// === 2. ВСПЛЫВАЮЩИЕ СООБЩЕНИЯ И АНТИ-МЕРЦАНИЕ ===
function showToast(text, isError = false) {
  let toast = document.getElementById('metflix-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'metflix-toast';
    toast.style.cssText = [
      'position: fixed',
      'bottom: 24px',
      'right: 24px',
      'z-index: 10000',
      'max-width: 380px',
      'padding: 14px 18px',
      'border-radius: 10px',
      'color: #fff',
      'font-size: 14px',
      'font-weight: 600',
      'box-shadow: 0 8px 24px rgba(0,0,0,0.45)',
      'transition: opacity 0.25s ease'
    ].join(';');
    document.body.appendChild(toast);
  }

  toast.style.background = isError ? '#dc2626' : '#1d4ed8';
  toast.style.border = isError ? '1px solid #f87171' : '1px solid #60a5fa';
  toast.textContent = text;
  toast.style.opacity = '1';
  toast.style.display = 'block';

  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => { toast.style.display = 'none'; }, 250);
  }, 4000);
}

function revealPageContent() {
  const antiFlicker = document.getElementById('anti-flicker');
  if (antiFlicker) antiFlicker.remove();
  const block = document.querySelector('main .content-block');
  if (block) block.style.visibility = 'visible';
}

// === 4. АВТОРИЗАЦИЯ, РЕГИСТРАЦИЯ И ПЕРЕХОД В ПРОФИЛЬ ===
function getAuth() {
  return {
    token: localStorage.getItem('metflix_token'),
    username: localStorage.getItem('metflix_user'),
    email: localStorage.getItem('metflix_email') || ''
  };
}

function setAuth(token, username, email = '') {
  localStorage.setItem('metflix_token', token);
  localStorage.setItem('metflix_user', username);
  if (email) {
    localStorage.setItem('metflix_email', email);
  }
  updateAuthHeaderButton();
}

function logout() {
  localStorage.removeItem('metflix_token');
  localStorage.removeItem('metflix_user');
  localStorage.removeItem('metflix_email');
  updateAuthHeaderButton();
  showToast('Вы вышли из аккаунта');
  if (window.location.pathname.includes('watchlist.html')) {
    renderWatchlistImmediate();
  }
  if (window.location.pathname.includes('profile.html')) {
    initProfilePage();
  }
}

function updateAuthHeaderButton() {
  const { token, username } = getAuth();
  const headerLoginBtn = document.querySelector('.header-actions > .btn-login');
  if (!headerLoginBtn) return;

  const existingLogout = document.getElementById('header-logout-btn');

  if (token && username) {
    headerLoginBtn.textContent = `👤 ${username}`;
    headerLoginBtn.title = 'Открыть мой профиль';
    headerLoginBtn.onclick = (e) => {
      e.preventDefault();
      window.location.href = 'profile.html';
    };

    if (!existingLogout) {
      const outBtn = document.createElement('button');
      outBtn.id = 'header-logout-btn';
      outBtn.type = 'button';
      outBtn.className = 'btn-action';
      outBtn.style.height = '36px';
      outBtn.textContent = 'Выйти';
      outBtn.onclick = (e) => {
        e.preventDefault();
        logout();
      };
      headerLoginBtn.insertAdjacentElement('afterend', outBtn);
    }
  } else {
    headerLoginBtn.textContent = 'Войти';
    headerLoginBtn.title = 'Войти или зарегистрироваться';
    headerLoginBtn.onclick = () => {
      if (typeof openAuthModal === 'function') {
        openAuthModal();
      } else {
        document.getElementById('auth-modal')?.classList.add('open');
      }
    };
    if (existingLogout) existingLogout.remove();
  }
}

function showFormError(formEl, message) {
  if (!formEl) return;
  let errBox = formEl.querySelector('.auth-error-msg');
  if (!errBox) {
    errBox = document.createElement('div');
    errBox.className = 'auth-error-msg';
    errBox.style.cssText = 'color: #f87171; font-size: 13px; margin-top: 6px; font-weight: 500;';
    const submitBtn = formEl.querySelector('button[type="submit"]');
    if (submitBtn) formEl.insertBefore(errBox, submitBtn);
    else formEl.appendChild(errBox);
  }
  errBox.textContent = message;
}

function initAuthForms() {
  updateAuthHeaderButton();

  const loginForm = document.getElementById('form-login');
  const regForm = document.getElementById('form-register');
  const forgotForm = document.getElementById('form-forgot');

  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      showFormError(loginForm, '');

      const email = document.getElementById('login-email')?.value.trim() || '';
      const password = document.getElementById('login-pass')?.value || '';

      if (!email || !password) {
        showFormError(loginForm, 'Заполните email и пароль');
        return;
      }

      try {
        const res = await fetch(`${API_BASE}/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });
        const data = await res.json();

        if (!res.ok) {
          const msg = data.detail || 'Неверный email или пароль';
          showFormError(loginForm, msg);
          showToast(msg, true);
          return;
        }

        setAuth(data.token, data.username, data.email || email);
        document.getElementById('auth-modal')?.classList.remove('open');
        loginForm.reset();
        showToast(`Добро пожаловать, ${data.username}!`);
        if (window.location.pathname.includes('watchlist.html')) {
          syncWatchlistWithServer();
        }
        if (window.location.pathname.includes('profile.html')) {
          initProfilePage();
        }
      } catch {
        const msg = 'Сервер не отвечает. Запустите uvicorn main:app --reload';
        showFormError(loginForm, msg);
        showToast(msg, true);
      }
    });
  }

  if (regForm) {
    regForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      showFormError(regForm, '');

      const username = document.getElementById('reg-name')?.value.trim() || '';
      const email = document.getElementById('reg-email')?.value.trim() || '';
      const password = document.getElementById('reg-pass')?.value || '';
      const confirmPass = document.getElementById('reg-pass-confirm')?.value || '';

      if (username.length < 2) {
        showFormError(regForm, 'Имя должно содержать минимум 2 символа');
        return;
      }
      if (!email.includes('@') || !email.includes('.')) {
        showFormError(regForm, 'Введите корректный email');
        return;
      }
      if (password.length < 4) {
        showFormError(regForm, 'Пароль должен быть не короче 4 символов');
        return;
      }
      if (password !== confirmPass) {
        showFormError(regForm, 'Пароли не совпадают');
        return;
      }

      try {
        const res = await fetch(`${API_BASE}/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, email, password })
        });
        const data = await res.json();

        if (!res.ok) {
          const msg = data.detail || 'Ошибка регистрации';
          showFormError(regForm, msg);
          showToast(msg, true);
          return;
        }

        setAuth(data.token, data.username, data.email || email);
        document.getElementById('auth-modal')?.classList.remove('open');
        regForm.reset();
        showToast(`Аккаунт создан! Добро пожаловать, ${data.username}`);
        if (window.location.pathname.includes('watchlist.html')) {
          syncWatchlistWithServer();
        }
        if (window.location.pathname.includes('profile.html')) {
          initProfilePage();
        }
      } catch {
        const msg = 'Сервер не отвечает. Запустите uvicorn main:app --reload';
        showFormError(regForm, msg);
        showToast(msg, true);
      }
    });
  }

  if (forgotForm) {
    forgotForm.addEventListener('submit', (e) => {
      e.preventDefault();
      showFormError(forgotForm, '');

      const email = document.getElementById('forgot-email')?.value.trim() || '';
      if (!email.includes('@') || !email.includes('.')) {
        showFormError(forgotForm, 'Введите корректный email аккаунта');
        return;
      }

      forgotForm.reset();
      showToast(`Ссылка для сброса пароля отправлена на ${email}`);
      if (typeof switchAuthTab === 'function') {
        switchAuthTab('login');
      }
    });
  }
}

// === 5. ФОРМА ОБРАТНОЙ СВЯЗИ (contacts.html) ===
function initFeedbackForm() {
  const form = document.getElementById('feedback-form');
  if (!form) return;

  const nameInput = document.getElementById('fb-name');
  const emailInput = document.getElementById('fb-email');
  const msgInput = document.getElementById('fb-message');

  const errName = document.getElementById('err-name');
  const errEmail = document.getElementById('err-email');
  const errMsg = document.getElementById('err-message');
  const successBox = document.getElementById('fb-success');

  function setFieldError(inputEl, errEl, text) {
    if (errEl) {
      errEl.textContent = text;
      errEl.style.color = '#f87171';
      errEl.style.display = text ? 'block' : 'none';
      errEl.style.marginTop = '4px';
      errEl.style.fontSize = '13px';
    }
    if (inputEl) {
      inputEl.style.borderColor = text ? '#f87171' : '';
    }
  }

  nameInput?.addEventListener('input', () => setFieldError(nameInput, errName, ''));
  emailInput?.addEventListener('input', () => setFieldError(emailInput, errEmail, ''));
  msgInput?.addEventListener('input', () => setFieldError(msgInput, errMsg, ''));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (successBox) successBox.style.display = 'none';

    const nameVal = (nameInput?.value || '').trim();
    const emailVal = (emailInput?.value || '').trim();
    const msgVal = (msgInput?.value || '').trim();

    let hasError = false;

    if (nameVal.length < 2) {
      setFieldError(nameInput, errName, 'Ошибка: введите ваше имя (минимум 2 символа).');
      hasError = true;
    } else {
      setFieldError(nameInput, errName, '');
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailVal)) {
      setFieldError(emailInput, errEmail, 'Ошибка: введите корректный email (например, ivan@mail.ru).');
      hasError = true;
    } else {
      setFieldError(emailInput, errEmail, '');
    }

    if (msgVal.length < 10) {
      setFieldError(msgInput, errMsg, 'Ошибка: сообщение должно содержать минимум 10 символов.');
      hasError = true;
    } else {
      setFieldError(msgInput, errMsg, '');
    }

    if (hasError) {
      showToast('Пожалуйста, исправьте ошибки в форме', true);
      return;
    }

    form.reset();
    if (successBox) {
      successBox.textContent = `Спасибо, ${nameVal}! Ваше сообщение успешно отправлено.`;
      successBox.style.display = 'block';
    }
    showToast('Сообщение успешно отправлено!');
  });
}

// === 6. ФИЛЬТРАЦИЯ И ПОИСК В КАТАЛОГЕ ===
const CATEGORY_LABEL_TO_TYPE = {
  'фильмы': 'movies',
  'сериалы': 'series',
  'дорамы': 'dorama',
  'аниме': 'anime',
  'мультфильмы': 'cartoons'
};

function getSelectedFilterTypes() {
  const fromCheckboxes = Array.from(document.querySelectorAll('input[name="type"]:checked'))
    .map(cb => cb.value.toLowerCase());
  if (fromCheckboxes.length > 0) return fromCheckboxes;

  const filterBody = document.querySelector('.filter-body');
  if (!filterBody) return [];

  return Array.from(filterBody.querySelectorAll('button.active, .tab-btn.active, .filter-tag.active, .cat-btn.active'))
    .map(btn => {
      const ds = (btn.dataset.type || btn.dataset.value || '').toLowerCase();
      if (ds) return ds;
      return CATEGORY_LABEL_TO_TYPE[btn.textContent.trim().toLowerCase()] || '';
    })
    .filter(Boolean);
}

function filterCatalogCards(silent = false) {
  if (window.location.pathname.includes('watchlist.html') || window.location.pathname.includes('profile.html')) return 0;

  const grid = document.querySelector('.movies-grid');
  if (!grid) return 0;

  const cards = Array.from(grid.querySelectorAll('.movie-card'));
  if (cards.length === 0) return 0;

  const errFilter = document.getElementById('err-filter');
  if (errFilter) errFilter.textContent = '';

  const searchInput = document.querySelector('.search-box input, header input[type="text"], header input[type="search"], input[placeholder*="Искать"]');
  const searchQuery = (searchInput?.value || '').trim().toLowerCase();

  const checkedTypes = getSelectedFilterTypes();

  const ratingVal = document.getElementById('f-rating')?.value || 'all';
  const voiceVal = (document.getElementById('f-voice')?.value || 'all').toLowerCase();
  const genreVal = (document.getElementById('f-genre')?.value || 'all').toLowerCase();
  const yearVal = document.getElementById('f-year')?.value || 'all';

  const minRating = ratingVal === 'all' ? 0 : parseFloat(ratingVal);
  let visibleCount = 0;

  cards.forEach(card => {
    const title = (card.querySelector('h3')?.textContent || '').toLowerCase();
    const cardType = (card.dataset.type || '').toLowerCase();
    const cardRating = parseFloat(card.dataset.rating || '0');
    const cardVoices = (card.dataset.voice || '').toLowerCase().split(/\s+/);
    const cardGenres = (card.dataset.genre || '').toLowerCase().split(/\s+/);
    const cardYear = parseInt(card.dataset.year || '0', 10);

    const matchSearch = !searchQuery || title.includes(searchQuery);
    const matchType = checkedTypes.length === 0 || checkedTypes.includes(cardType);
    const matchRating = cardRating >= minRating;
    const matchVoice = voiceVal === 'all' || cardVoices.includes(voiceVal);
    const matchGenre = genreVal === 'all' || cardGenres.includes(genreVal);

    let matchYear = true;
    if (yearVal !== 'all') {
      if (yearVal === '2020-2023') {
        matchYear = cardYear >= 2020 && cardYear <= 2023;
      } else {
        matchYear = cardYear === parseInt(yearVal, 10);
      }
    }

    if (matchSearch && matchType && matchRating && matchVoice && matchGenre && matchYear) {
      card.style.display = '';
      visibleCount++;
    } else {
      card.style.display = 'none';
    }
  });

  if (visibleCount === 0 && !silent) {
    const noResText = 'По заданным параметрам фильмов не найдено. Попробуйте ослабить фильтры или нажать «Сбросить».';
    if (errFilter) {
      errFilter.textContent = noResText;
      errFilter.style.color = '#f87171';
    }
    showToast('По выбранным фильтрам ничего не найдено', true);
  }

  return visibleCount;
}

function initCatalogFilters() {
  const filterBody = document.querySelector('.filter-body');
  const searchInput = document.querySelector('.search-box input, header input[type="text"], header input[type="search"], input[placeholder*="Искать"]');
  const searchBox = searchInput?.closest('.search-box, .header-search, form, div') || searchInput?.parentElement;
  const searchBtn = searchBox?.querySelector('button, .search-btn, svg');

  if (searchInput) {
    let dropdown = document.getElementById('metflix-search-dropdown');
    if (!dropdown) {
      dropdown = document.createElement('div');
      dropdown.id = 'metflix-search-dropdown';
      dropdown.style.cssText = [
        'position: fixed',
        'width: 340px',
        'max-width: 92vw',
        'max-height: 430px',
        'overflow-y: auto',
        'background: #131f30',
        'border: 1px solid #3b82f6',
        'border-radius: 10px',
        'box-shadow: 0 14px 36px rgba(0,0,0,0.75)',
        'z-index: 99999',
        'display: none',
        'padding: 6px'
      ].join(';');
      document.body.appendChild(dropdown);
    }

    function positionDropdown() {
      const rect = (searchBox || searchInput).getBoundingClientRect();
      const dropWidth = Math.max(320, rect.width);
      const leftPos = Math.min(rect.left, window.innerWidth - dropWidth - 12);
      dropdown.style.top = `${rect.bottom + 6}px`;
      dropdown.style.left = `${Math.max(12, leftPos)}px`;
      dropdown.style.width = `${dropWidth}px`;
    }

    let searchTimer = null;
    let lastQuery = '';

    function closeSearchDropdown() {
      dropdown.style.display = 'none';
    }

    document.addEventListener('click', (e) => {
      if (!dropdown.contains(e.target) && e.target !== searchInput && (!searchBox || !searchBox.contains(e.target))) {
        closeSearchDropdown();
      }
    });
    window.addEventListener('resize', () => {
      if (dropdown.style.display === 'block') positionDropdown();
    });

    function getLocalCardMatches(q) {
      const normQ = q.toLowerCase();
      const seen = new Set();
      const matches = [];
      document.querySelectorAll('.movie-card').forEach(card => {
        const title = (card.querySelector('h3')?.textContent || card.dataset.title || '').trim();
        if (!title || seen.has(title.toLowerCase()) || !title.toLowerCase().includes(normQ)) return;
        seen.add(title.toLowerCase());
        matches.push({
          kpId: card.dataset.kpId || '',
          title,
          poster: card.querySelector('img')?.src || POSTER_FALLBACK_SVG,
          year: card.querySelector('.movie-year')?.textContent.trim() || card.dataset.year || '2026',
          rating: (card.querySelector('.rating-kp')?.textContent || card.dataset.rating || '7.8').replace(/^(КП|★)\s*/i, '').trim(),
          type: card.dataset.type || 'movies',
          orig: ''
        });
      });
      return matches;
    }

    function renderDropdownResults(items, q) {
      if (items.length === 0) {
        dropdown.innerHTML = '<div style="padding: 12px; color: #94a3b8; font-size: 13px; text-align: center;">Ничего не найдено</div>';
        return;
      }

      dropdown.innerHTML = items.slice(0, 6).map((item, idx) => `
        <div class="live-search-item" data-idx="${idx}" style="display: flex; align-items: center; gap: 10px; padding: 8px; border-radius: 7px; cursor: pointer;">
          <img src="${item.poster}" alt="${item.title}" style="width: 40px; height: 58px; object-fit: cover; border-radius: 5px; flex-shrink: 0;" onerror="this.onerror=null;this.src=POSTER_FALLBACK_SVG;">
          <div style="min-width: 0; flex: 1;">
            <div style="color: #fff; font-size: 13px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${item.title}</div>
            <div style="color: #94a3b8; font-size: 11px; margin-top: 2px;">${[item.type === 'series' ? 'Сериал' : 'Фильм', item.year, item.orig].filter(Boolean).join(' · ')}</div>
            ${item.rating ? `<div style="color: #4ade80; font-size: 11px; font-weight: 700; margin-top: 2px;">★ ${item.rating}</div>` : ''}
          </div>
        </div>
      `).join('') + `
        <div id="live-search-all-btn" style="margin-top: 4px; padding: 8px; text-align: center; background: #1d4ed8; color: #fff; font-size: 12px; font-weight: 600; border-radius: 6px; cursor: pointer;">
          Показать все результаты в каталоге →
        </div>
      `;

      dropdown.querySelectorAll('.live-search-item').forEach(el => {
        el.addEventListener('mouseenter', () => { el.style.background = '#1e2f47'; });
        el.addEventListener('mouseleave', () => { el.style.background = 'transparent'; });
        el.addEventListener('click', () => {
          const chosen = items[Number(el.dataset.idx)];
          localStorage.setItem('metflix_selected_movie', JSON.stringify({
            kpId: chosen.kpId || '',
            title: chosen.title,
            poster: chosen.poster,
            year: chosen.year || '2026',
            ratingKp: chosen.rating || '7.5',
            type: chosen.type || 'movies',
            genre: 'drama',
            voice: 'dub hdrezka'
          }));
          window.location.href = 'moviecard.html';
        });
      });

      document.getElementById('live-search-all-btn')?.addEventListener('click', () => {
        submitFullSearch(q);
      });
    }

    async function runLiveSearch(query) {
      const q = query.trim();
      if (q.length < 2) {
        closeSearchDropdown();
        return;
      }
      lastQuery = q;
      positionDropdown();

      const localMatches = getLocalCardMatches(q);
      if (localMatches.length > 0) {
        renderDropdownResults(localMatches, q);
      } else {
        dropdown.innerHTML = '<div style="padding: 12px; color: #94a3b8; font-size: 13px; text-align: center;">Поиск фильмов...</div>';
      }
      dropdown.style.display = 'block';

      try {
        const res = await fetch(
          `https://kinopoiskapiunofficial.tech/api/v2.1/films/search-by-keyword?keyword=${encodeURIComponent(q)}&page=1`,
          { headers: { 'X-API-KEY': KP_API_KEY, 'Content-Type': 'application/json' } }
        );
        if (!res.ok || lastQuery !== q) return;

        const data = await res.json();
        const apiMatches = (data.films || [])
          .filter(f => (f.nameRu || f.nameEn) && f.posterUrlPreview && !f.posterUrlPreview.includes('no-poster'))
          .map(f => ({
            kpId: f.filmId || '',
            title: f.nameRu || f.nameEn,
            orig: f.nameEn && f.nameRu ? f.nameEn : '',
            poster: f.posterUrlPreview,
            year: f.year || '',
            rating: f.rating && f.rating !== 'null' ? f.rating : '',
            type: (f.type === 'TV_SERIES' || f.type === 'MINI_SERIES') ? 'series' : 'movies'
          }));

        if (lastQuery !== q) return;

        const merged = [...localMatches];
        apiMatches.forEach(item => {
          if (!merged.some(m => m.title.toLowerCase() === item.title.toLowerCase())) {
            merged.push(item);
          }
        });
        positionDropdown();
        renderDropdownResults(merged, q);
      } catch {}
    }

    async function submitFullSearch(queryText) {
      const q = (queryText || '').trim();
      closeSearchDropdown();

      if (!window.location.pathname.includes('catalog.html')) {
        if (q) window.location.href = `catalog.html?q=${encodeURIComponent(q)}`;
        return;
      }

      const grid = document.querySelector('.movies-grid');
      if (!grid) return;

      if (!q) {
        filterCatalogCards(false);
        return;
      }

      const visibleNow = filterCatalogCards(true);
      if (visibleNow >= 6) return;

      try {
        const res = await fetch(
          `https://kinopoiskapiunofficial.tech/api/v2.1/films/search-by-keyword?keyword=${encodeURIComponent(q)}&page=1`,
          { headers: { 'X-API-KEY': KP_API_KEY, 'Content-Type': 'application/json' } }
        );
        if (!res.ok) return;
        const data = await res.json();
        const existingTitles = new Set(
          Array.from(grid.querySelectorAll('.movie-card h3')).map(h => h.textContent.trim().toLowerCase())
        );

        const foundFilms = (data.films || []).filter(f => {
          const t = (f.nameRu || f.nameEn || '').trim();
          const p = (f.posterUrlPreview || '').toLowerCase();
          return t && !existingTitles.has(t.toLowerCase()) && p.startsWith('http') && !p.includes('no-poster');
        }).slice(0, 12);

        if (foundFilms.length > 0) {
          const cardsHTML = foundFilms.map(f => {
            const title = (f.nameRu || f.nameEn).trim();
            const year = f.year || '2025';
            const rating = f.rating && f.rating !== 'null' ? f.rating : '7.5';
            const isSeries = f.type === 'TV_SERIES' || f.type === 'MINI_SERIES';
            return `
              <div class="movie-card" data-kp-id="${f.filmId || ''}" data-title="${title}" data-year="${year}" data-rating="${rating}" data-type="${isSeries ? 'series' : 'movies'}" data-genre="drama" data-voice="dub hdrezka">
                <a href="moviecard.html" style="display:block; width:100%; height:100%; text-decoration:none; color:inherit;">
                  <img src="${f.posterUrlPreview}" alt="${title}" loading="lazy" onerror="this.onerror=null;this.src=POSTER_FALLBACK_SVG;">
                  <div class="movie-card-overlay">
                    <h3>${title}</h3>
                    <div class="movie-meta-info">
                      <span class="movie-year">${year}</span>
                      <div class="movie-ratings-row"><span class="rating-kp">КП ${rating}</span></div>
                    </div>
                  </div>
                </a>
              </div>
            `;
          }).join('');
          grid.insertAdjacentHTML('beforeend', cardsHTML);
        }
        filterCatalogCards(false);
      } catch {
        filterCatalogCards(false);
      }
    }

    searchInput.addEventListener('input', () => {
      if (window.location.pathname.includes('catalog.html')) {
        filterCatalogCards(true);
      }
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => runLiveSearch(searchInput.value), 250);
    });

    searchInput.addEventListener('focus', () => {
      if (searchInput.value.trim().length >= 2) {
        runLiveSearch(searchInput.value);
      }
    });

    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        submitFullSearch(searchInput.value);
      }
    });

    if (searchBtn) {
      searchBtn.style.cursor = 'pointer';
      searchBtn.addEventListener('click', (e) => {
        e.preventDefault();
        submitFullSearch(searchInput.value);
      });
    }

    const urlQuery = new URLSearchParams(window.location.search).get('q');
    if (urlQuery && window.location.pathname.includes('catalog.html')) {
      searchInput.value = urlQuery;
      submitFullSearch(urlQuery);
    }
  }

  if (!filterBody) return;

  const applyBtn = filterBody.querySelector('.btn-login');
  const resetBtn = filterBody.querySelector('.btn-action');

  // Кнопки выбора категорий (Фильмы, Сериалы, Дорамы, Аниме, Мультфильмы)
  const catButtons = Array.from(filterBody.querySelectorAll('button')).filter(b =>
    Object.prototype.hasOwnProperty.call(CATEGORY_LABEL_TO_TYPE, b.textContent.trim().toLowerCase())
  );

  catButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const visible = filterCatalogCards(true);
      if (visible < 6 && typeof window._metflixTriggerCatalogLoadMore === 'function') {
        window._metflixTriggerCatalogLoadMore(true);
      } else {
        filterCatalogCards(false);
      }
    });
  });

  if (applyBtn) {
    applyBtn.addEventListener('click', () => {
      const visible = filterCatalogCards(true);
      if (visible < 6 && typeof window._metflixTriggerCatalogLoadMore === 'function') {
        window._metflixTriggerCatalogLoadMore(true);
      } else {
        filterCatalogCards(false);
      }
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      document.querySelectorAll('input[name="type"]').forEach(cb => { cb.checked = false; });
      catButtons.forEach(b => b.classList.remove('active'));
      ['f-rating', 'f-voice', 'f-genre', 'f-year'].forEach(id => {
        const sel = document.getElementById(id);
        if (sel) sel.value = 'all';
      });
      if (searchInput) searchInput.value = '';
      const errFilter = document.getElementById('err-filter');
      if (errFilter) errFilter.textContent = '';

      filterCatalogCards(false);
      showToast('Фильтры сброшены');
    });
  }

  filterBody.querySelectorAll('input, select').forEach(el => {
    el.addEventListener('change', () => {
      const visible = filterCatalogCards(true);
      if (visible < 6 && typeof window._metflixTriggerCatalogLoadMore === 'function') {
        window._metflixTriggerCatalogLoadMore(true);
      } else {
        filterCatalogCards(false);
      }
    });
  });
}

// === 6.1. КНОПКА ПОДГРУЗКИ «• • •» В КАТАЛОГЕ И НА ГЛАВНОЙ ===
// === 6.1. КНОПКА ПОДГРУЗКИ «• • •» В КАТАЛОГЕ И НА ГЛАВНОЙ ===
// === 6.1. КНОПКА ПОДГРУЗКИ «• • •» В КАТАЛОГЕ И НА ГЛАВНОЙ ===
function initLoadMoreCatalog() {
  if (window.location.pathname.includes('watchlist.html') || window.location.pathname.includes('profile.html') || window.location.pathname.includes('moviecard.html')) return;

  const grids = Array.from(document.querySelectorAll('.movies-grid'));
  if (grids.length === 0) return;

  const KP_GENRE_IDS = {
    action: '11',
    drama: '2',
    comedy: '13',
    thriller: '1',
    scifi: '6',
    horror: '17',
    love: '4'
  };

  function isAsianDoramaCountry(film) {
    const countries = (film.countries || []).map(c => (c.country || '').toLowerCase());
    return countries.some(c =>
      c.includes('корея') || c.includes('япония') || c.includes('китай') || c.includes('тайвань')
    );
  }

  function isCartoonOrAnime(film) {
    const genres = (film.genres || []).map(g => (g.genre || '').toLowerCase());
    return genres.some(g => g.includes('мультфильм') || g.includes('аниме'));
  }

  function mapKpToCardAttrs(film, forcedType = null) {
    const genresArr = Array.isArray(film.genres) ? film.genres.map(g => (g.genre || '').toLowerCase()) : [];

    let type = forcedType || 'movies';
    if (!forcedType) {
      if (genresArr.some(g => g.includes('аниме'))) type = 'anime';
      else if (genresArr.some(g => g.includes('мультфильм'))) type = 'cartoons';
      else if (film.type === 'TV_SERIES' || film.type === 'MINI_SERIES') {
        type = isAsianDoramaCountry(film) ? 'dorama' : 'series';
      }
    }

    const mappedGenres = [];
    genresArr.forEach(g => {
      if (g.includes('боевик')) mappedGenres.push('action');
      if (g.includes('драма')) mappedGenres.push('drama');
      if (g.includes('комед')) mappedGenres.push('comedy');
      if (g.includes('триллер')) mappedGenres.push('thriller');
      if (g.includes('фантаст')) mappedGenres.push('scifi');
      if (g.includes('ужас')) mappedGenres.push('horror');
      if (g.includes('мелодрам')) mappedGenres.push('love');
    });
    const genreAttr = mappedGenres.length > 0 ? Array.from(new Set(mappedGenres)).join(' ') : 'drama';

    let voiceAttr = 'dub hdrezka';
    if (type === 'series' || type === 'dorama') voiceAttr = 'dub hdrezka lostfilm tvshows';
    else if (type === 'anime') voiceAttr = 'dub sub le-vitation';

    return { type, genreAttr, voiceAttr };
  }

  function buildKpUrlForCategory(catType, pageNum, ratingFrom, genreVal, yearVal, isRussianOnly) {
    const params = new URLSearchParams({
      order: 'NUM_VOTE',
      page: String(pageNum),
      ratingFrom: String(ratingFrom || '6')
    });

    let apiType = 'ALL';
    if (catType === 'movies') {
      apiType = 'FILM';
    } else if (catType === 'series') {
      apiType = 'TV_SERIES';
    } else if (catType === 'anime') {
      apiType = 'ALL';
      params.set('genres', '24');
    } else if (catType === 'cartoons') {
      apiType = 'ALL';
      params.set('genres', '18');
    } else if (catType === 'dorama') {
      apiType = 'TV_SERIES';
      params.set('countries', '49');
    }

    params.set('type', apiType);
    if (isRussianOnly && !params.has('countries')) params.set('countries', '34');
    if (genreVal !== 'all' && KP_GENRE_IDS[genreVal] && !params.has('genres')) {
      params.set('genres', KP_GENRE_IDS[genreVal]);
    }
    if (yearVal !== 'all') {
      if (yearVal === '2020-2023') {
        params.set('yearFrom', '2020');
        params.set('yearTo', '2023');
      } else {
        params.set('yearFrom', yearVal);
        params.set('yearTo', yearVal);
      }
    } else {
      params.set('yearFrom', '2012');
      params.set('yearTo', '2026');
    }

    return `https://kinopoiskapiunofficial.tech/api/v2.2/films?${params.toString()}`;
  }

  grids.forEach((grid, gridIdx) => {
    const parent = grid.parentElement;
    if (!parent) return;

    let loadBtn = grid.nextElementSibling;
    if (!loadBtn || loadBtn.classList.contains('movies-grid')) {
      loadBtn = Array.from(parent.querySelectorAll('button, a, div')).find(el => {
        if (el === grid || grid.contains(el) || el.contains(grid)) return false;
        const txt = el.textContent.replace(/\s+/g, '').trim();
        return txt === '...' || txt === '•••' || txt === '···' || el.children.length === 3;
      });
    }
    if (!loadBtn) return;

    const section = grid.closest('section, .content-block') || parent;
    const badgeText = (section.querySelector('.category-badge-btn')?.textContent || '').toLowerCase();
    const isRussianOnly = badgeText.includes('русск');
    const isForeignOnly = badgeText.includes('зарубеж');

    let pageByCategory = {};
    let isLoading = false;
    let exhausted = false;
    loadBtn.style.cursor = 'pointer';

    const resetPaginationState = () => {
      pageByCategory = {};
      exhausted = false;
      loadBtn.style.display = '';
    };

    document.querySelector('.filter-body')?.addEventListener('change', resetPaginationState);
    document.querySelector('.filter-body .btn-action')?.addEventListener('click', resetPaginationState);
    document.querySelector('.search-box input')?.addEventListener('input', resetPaginationState);

    async function loadNextBatch(isAutoFromFilter = false) {
      if (isLoading || exhausted) return;
      isLoading = true;
      loadBtn.style.opacity = '0.5';

      const existingTitles = new Set(
        Array.from(grid.querySelectorAll('.movie-card h3')).map(h => h.textContent.trim().toLowerCase())
      );

      const currentVisible = filterCatalogCards(true);
      const remainder = currentVisible % 6;
      const targetToAdd = remainder === 0 ? 6 : (6 - remainder);

      let addedVisibleCount = 0;
      let round = 0;

      try {
        while (addedVisibleCount < targetToAdd && round < 5) {
          round += 1;

          const checkedTypes = getSelectedFilterTypes();
          const categoriesToFetch = checkedTypes.length > 0 ? checkedTypes : ['all'];
          const ratingVal = document.getElementById('f-rating')?.value || 'all';
          const genreVal = (document.getElementById('f-genre')?.value || 'all').toLowerCase();
          const yearVal = document.getElementById('f-year')?.value || 'all';
          const searchQuery = (document.querySelector('.search-box input')?.value || '').trim();

          let gotAnyFromApi = false;

          for (const catType of categoriesToFetch) {
            if (addedVisibleCount >= targetToAdd) break;

            pageByCategory[catType] = (pageByCategory[catType] || 0) + 1;
            const pageNum = pageByCategory[catType];

            const url = searchQuery
              ? `https://kinopoiskapiunofficial.tech/api/v2.1/films/search-by-keyword?keyword=${encodeURIComponent(searchQuery)}&page=${pageNum}`
              : buildKpUrlForCategory(catType, pageNum, ratingVal !== 'all' ? ratingVal : '6', genreVal, yearVal, isRussianOnly);

            const res = await fetch(url, {
              headers: { 'X-API-KEY': KP_API_KEY, 'Content-Type': 'application/json' }
            });
            if (!res.ok) continue;

            const data = await res.json();
            const rawList = data.items || data.films || [];
            if (rawList.length > 0) gotAnyFromApi = true;

            const neededNow = targetToAdd - addedVisibleCount;
            const forcedType = catType !== 'all' ? catType : null;

            const validFilms = rawList.filter(film => {
              const title = (film.nameRu || film.nameOriginal || '').trim();
              if (!title || existingTitles.has(title.toLowerCase())) return false;
              const poster = (film.posterUrlPreview || film.posterUrl || '').toLowerCase();
              if (!poster.startsWith('http') || poster.includes('no-poster') || poster.includes('noposter')) return false;

              if (isForeignOnly) {
                const countries = (film.countries || []).map(c => (c.country || '').toLowerCase());
                if (countries.includes('россия') || countries.includes('ссср')) return false;
              }

              if (catType === 'dorama') {
                if (!isAsianDoramaCountry(film) || isCartoonOrAnime(film)) return false;
              } else if (catType === 'series') {
                if (isCartoonOrAnime(film) || isAsianDoramaCountry(film)) return false;
              } else if (catType === 'movies') {
                if (isCartoonOrAnime(film)) return false;
              }

              return true;
            }).slice(0, neededNow);

            if (validFilms.length === 0) continue;

            const newCardsHTML = validFilms.map(film => {
              const kpId = film.kinopoiskId || film.filmId || '';
              const title = (film.nameRu || film.nameOriginal || 'Без названия').trim();
              existingTitles.add(title.toLowerCase());
              const poster = film.posterUrlPreview || film.posterUrl || POSTER_FALLBACK_SVG;
              const rating = film.ratingKinopoisk || film.rating || film.ratingImdb || '7.6';
              const year = film.year || '2025';
              const { type, genreAttr, voiceAttr } = mapKpToCardAttrs(film, forcedType);

              return `
                <div class="movie-card" data-kp-id="${kpId}" data-title="${title}" data-year="${year}" data-rating="${rating}" data-type="${type}" data-genre="${genreAttr}" data-voice="${voiceAttr}">
                  <a href="moviecard.html" style="display:block; width:100%; height:100%; text-decoration:none; color:inherit;">
                    <img src="${poster}" alt="${title}" loading="lazy" onerror="this.onerror=null;this.src=POSTER_FALLBACK_SVG;">
                    <div class="movie-card-overlay">
                      <h3>${title}</h3>
                      <div class="movie-meta-info">
                        <span class="movie-year">${year}</span>
                        <div class="movie-ratings-row"><span class="rating-kp">КП ${rating}</span></div>
                      </div>
                    </div>
                  </a>
                </div>
              `;
            }).join('');

            const beforeVisible = filterCatalogCards(true);
            grid.insertAdjacentHTML('beforeend', newCardsHTML);
            const afterVisible = filterCatalogCards(true);
            addedVisibleCount += Math.max(0, afterVisible - beforeVisible);
          }

          if (!gotAnyFromApi) {
            exhausted = true;
            break;
          }
        }

        if (exhausted || addedVisibleCount === 0) {
          exhausted = true;
          loadBtn.style.display = 'none';
          if (filterCatalogCards(true) === 0) {
            filterCatalogCards(false);
          } else if (!isAutoFromFilter) {
            showToast('Все доступные релизы по этим параметрам уже загружены');
          }
        } else if (!isAutoFromFilter) {
          showToast(`Загружено ещё ${addedVisibleCount} релизов`);
        }
      } catch {
        if (!isAutoFromFilter) showToast('Ошибка загрузки с Кинопоиска', true);
      } finally {
        isLoading = false;
        loadBtn.style.opacity = '';
      }
    }

    if (gridIdx === 0) {
      window._metflixTriggerCatalogLoadMore = (isAuto) => {
        resetPaginationState();
        loadNextBatch(isAuto);
      };
    }

    loadBtn.addEventListener('click', (e) => {
      e.preventDefault();
      loadNextBatch(false);
    });
  });
}

// === 7. СПИСОК «СМОТРЕТЬ ПОЗЖЕ» ===
const GENRE_MAP = {
  action: 'Боевик',
  drama: 'Драма',
  comedy: 'Комедия',
  thriller: 'Триллер',
  scifi: 'Фантастика',
  horror: 'Ужасы',
  love: 'Мелодрама'
};

const VOICE_MAP = {
  dub: 'Полный дубляж',
  hdrezka: 'HDrezka Studio',
  lostfilm: 'LostFilm',
  tvshows: 'TVShows',
  sub: 'Субтитры',
  'le-vitation': 'LE-Vitation'
};

const TYPE_MAP = {
  movies: 'Фильмы',
  series: 'Сериалы',
  dorama: 'Дорамы',
  anime: 'Аниме',
  cartoons: 'Мультфильмы'
};

function getUserStorageKey(baseKey) {
  const { email, username } = getAuth();
  const userSuffix = (email || username || 'guest').trim().toLowerCase();
  return `${baseKey}_${userSuffix}`;
}

function getLocalWatchlist() {
  try {
    const raw = localStorage.getItem(getUserStorageKey('metflix_watchlist_items'));
    if (raw) return JSON.parse(raw);
  } catch {}
  return [];
}

function saveLocalWatchlist(items) {
  localStorage.setItem(getUserStorageKey('metflix_watchlist_items'), JSON.stringify(items));
}

function isInWatchlist(...titles) {
  const normalized = titles.filter(Boolean).map(t => t.trim().toLowerCase());
  if (normalized.length === 0) return false;
  return getLocalWatchlist().some(item => {
    const itemTitle = (item.title || '').trim().toLowerCase();
    const itemOrig = (item.altTitle || '').trim().toLowerCase();
    return normalized.includes(itemTitle) || (itemOrig && normalized.includes(itemOrig));
  });
}

function markButtonAsAdded(btn) {
  if (!btn) return;
  btn.textContent = '✓ Добавлено';
  btn.disabled = true;
  btn.style.background = 'rgba(34, 197, 94, 0.2)';
  btn.style.borderColor = '#22c55e';
  btn.style.color = '#4ade80';
  btn.style.cursor = 'default';
}

async function addMovieObjectToWatchlist(movieObj) {
  if (!movieObj || !movieObj.title) return false;

  const list = getLocalWatchlist();
  if (isInWatchlist(movieObj.title, movieObj.altTitle)) {
    return true;
  }

  list.unshift({
    id: movieObj.id || null,
    kpId: movieObj.kpId || null,
    title: movieObj.title,
    altTitle: movieObj.altTitle || '',
    poster: movieObj.poster || '',
    year: movieObj.year || '2026',
    ratingKp: String(movieObj.ratingKp || '7.5').replace(/^КП\s*/i, ''),
    ratingImdb: String(movieObj.ratingImdb || '').replace(/^IMDb\s*/i, ''),
    type: movieObj.type || 'movies',
    genre: movieObj.genre || '',
    voice: movieObj.voice || ''
  });
  saveLocalWatchlist(list);
  showToast(`«${movieObj.title}» добавлен в «Смотреть позже»`);

  const { token } = getAuth();
  if (token) {
    try {
      let dbId = movieObj.id;
      if (!dbId) {
        const resMovies = await fetch(`${API_BASE}/movies`);
        if (resMovies.ok) {
          const all = await resMovies.json();
          const found = all.find(m => m.title.toLowerCase() === movieObj.title.toLowerCase());
          if (found) dbId = found.id;
        }
      }
      if (dbId) {
        await fetch(`${API_BASE}/watchlist`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ movie_id: Number(dbId) })
        });
      }
    } catch {}
  }
  return true;
}

async function removeMovieFromWatchlist(title, movieId = null) {
  const updated = getLocalWatchlist().filter(
    item => item.title.toLowerCase() !== (title || '').toLowerCase()
  );
  saveLocalWatchlist(updated);
  showToast(`«${title}» убран из списка`);

  const { token } = getAuth();
  if (token && movieId) {
    try {
      await fetch(`${API_BASE}/watchlist/${Number(movieId)}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
    } catch {}
  }
}

function renderWatchlistImmediate() {
  if (!window.location.pathname.includes('watchlist.html')) return;

  const grid = document.querySelector('.movies-grid');
  if (!grid) {
    revealPageContent();
    return;
  }

  const items = getLocalWatchlist();
  if (items.length === 0) {
    grid.innerHTML = '<p style="color: var(--text-gray); grid-column: 1 / -1;">Ваш список «Смотреть позже» пуст.</p>';
    revealPageContent();
    return;
  }

  grid.innerHTML = items.map(movie => `
    <div class="movie-card" data-id="${movie.id || ''}" data-kp-id="${movie.kpId || ''}" data-title="${movie.title}" data-year="${movie.year || ''}" data-rating="${movie.ratingKp || ''}" data-type="${movie.type || ''}" data-genre="${movie.genre || ''}" data-voice="${movie.voice || ''}" style="height: 300px; cursor: pointer;">
      <a href="moviecard.html" style="display:block; width:100%; height:100%; text-decoration:none; color:inherit;">
        <img src="${resolvePosterUrl(movie.poster, movie.title)}" alt="${movie.title}" onerror="this.onerror=null;this.src=POSTER_FALLBACK_SVG;">
        <div class="movie-card-overlay">
          <h3>${movie.title}</h3>
          <p style="font-size: 0.75rem; color: #4ade80; margin: 4px 0;">★ ${movie.ratingKp || '7.5'}</p>
          <button type="button" class="tab-btn remove-wl-btn" style="width: 100%; margin-top: 6px;">Убрать</button>
        </div>
      </a>
    </div>
  `).join('');

  grid.querySelectorAll('.remove-wl-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const card = btn.closest('.movie-card');
      const title = card?.dataset.title || card?.querySelector('h3')?.textContent.trim() || '';
      const id = card?.dataset.id || null;
      removeMovieFromWatchlist(title, id);
      renderWatchlistImmediate();
    });
  });

  revealPageContent();
}

async function syncWatchlistWithServer() {
  if (!window.location.pathname.includes('watchlist.html')) return;
  const { token } = getAuth();
  if (!token) return;

  try {
    const res = await fetch(`${API_BASE}/watchlist`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!res.ok) return;
    const serverItems = await res.json();
    if (serverItems.length > 0) {
      const local = getLocalWatchlist();
      serverItems.forEach(s => {
        if (!local.some(l => l.title.toLowerCase() === s.title.toLowerCase())) {
          local.push({
            id: s.id,
            title: s.title,
            poster: s.poster,
            year: String(s.year),
            ratingKp: String(s.rating_kp),
            ratingImdb: String(s.rating_imdb),
            type: 'movies',
            genre: s.genre,
            voice: s.voice
          });
        }
      });
      saveLocalWatchlist(local);
      renderWatchlistImmediate();
    }
  } catch {}
}

function showNetworkError(container, onRetry) {
  if (!container) return;

  container.innerHTML = `
    <div class="network-error-box" style="grid-column: 1 / -1; width: 100%; padding: 32px 20px; background: #131c2e; border: 1px solid #24324d; border-radius: 10px; text-align: center; box-sizing: border-box;">
      <div style="font-size: 18px; font-weight: 700; color: #ffffff; margin-bottom: 8px;">
        Не удалось загрузить данные
      </div>
      <div style="font-size: 14px; color: #94a3b8; margin-bottom: 20px;">
        Проверьте подключение к интернету или доступность сервера и попробуйте снова.
      </div>
      <button type="button" class="network-retry-btn" style="padding: 10px 24px; background: #2563eb; color: #ffffff; border: none; border-radius: 6px; font-size: 14px; font-weight: 600; cursor: pointer;">
        Повторить запрос
      </button>
    </div>
  `;

  const retryBtn = container.querySelector('.network-retry-btn');
  if (retryBtn && typeof onRetry === 'function') {
    retryBtn.addEventListener('click', onRetry);
  }
}

// === 8. ПЕРЕДАЧА ДАННЫХ С КАРТОЧКИ В moviecard.html ===
function extractMovieDataFromCard(card) {
  const title = card.querySelector('h3')?.textContent.trim() || '';
  const poster = card.querySelector('img')?.src || '';
  const year = card.querySelector('.movie-year')?.textContent.trim() || card.dataset.year || '2026';
  const rawKp = card.querySelector('.rating-kp')?.textContent.trim() || card.dataset.rating || '';
  const ratingKp = rawKp.replace(/^(КП|КР|★)\s*/i, '').trim();
  const rawImdb = card.querySelector('.rating-imdb')?.textContent.trim() || '';
  const ratingImdb = rawImdb.replace(/^IMDb\s*/i, '').trim();
  const type = card.dataset.type || 'movies';
  const genre = card.dataset.genre || '';
  const voice = card.dataset.voice || '';
  const id = card.dataset.id || '';
  const kpId = card.dataset.kpId || '';

  return { id, kpId, title, poster, year, ratingKp, ratingImdb, type, genre, voice };
}

function initMovieCardClickCapture() {
  document.addEventListener('click', (e) => {
    if (e.target.closest('button')) return;

    const card = e.target.closest('.movie-card');
    if (!card) return;

    const link = card.tagName === 'A' ? card : card.querySelector('a');
    if (!link || !link.getAttribute('href')?.includes('moviecard.html')) return;

    const data = extractMovieDataFromCard(card);
    if (data.title) {
      localStorage.setItem('metflix_selected_movie', JSON.stringify(data));
    }
  });
}

// === 9. ПОЛУЧЕНИЕ РЕАЛЬНОГО ОПИСАНИЯ И СЮЖЕТА ===
function getKpCache() {
  try {
    return JSON.parse(localStorage.getItem('metflix_kp_cache_v8') || '{}');
  } catch {
    return {};
  }
}

function saveKpCache(title, details) {
  if (!details || !details.description) return;
  try {
    const cache = getKpCache();
    cache[title.toLowerCase()] = details;
    localStorage.setItem('metflix_kp_cache_v8', JSON.stringify(cache));
  } catch {}
}

function normalizeTitleForMatch(str) {
  return (str || '')
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[«»"'():.,!?–—-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getCatalogPreset(title) {
  const key = (title || '').trim().toLowerCase();
  if (CATALOG_DESCRIPTIONS[key]) return CATALOG_DESCRIPTIONS[key];

  const normKey = normalizeTitleForMatch(title);
  for (const [k, val] of Object.entries(CATALOG_DESCRIPTIONS)) {
    if (normalizeTitleForMatch(k) === normKey) return val;
  }
  return null;
}

function buildSearchQueries(title) {
  const clean = (title || '').trim();
  const queries = [clean];

  if (clean.includes(':')) {
    queries.push(clean.split(':')[0].trim());
  }

  const shortByWords = clean
    .replace(/\s+(в\s+это\s+рождество|в\s+рождество|из\s+[а-яё-]+|часть\s+\d+|сезон\s+\d+)$/i, '')
    .trim();
  if (shortByWords && shortByWords !== clean) {
    queries.push(shortByWords);
  }

  const words = clean.split(/\s+/);
  if (words.length >= 4) {
    queries.push(words.slice(0, 3).join(' '));
    queries.push(words.slice(0, 2).join(' '));
  }

  return Array.from(new Set(queries.filter(q => q.length >= 3)));
}

function isRelevantTitleMatch(candidateTitle, targetTitle) {
  const candNorm = normalizeTitleForMatch(candidateTitle);
  const targNorm = normalizeTitleForMatch(targetTitle);
  if (!candNorm || !targNorm) return false;
  if (candNorm === targNorm) return true;
  if (targNorm.startsWith(candNorm + ' ') || candNorm.startsWith(targNorm + ' ')) return true;

  const stopWords = new Set(['в', 'на', 'и', 'из', 'с', 'по', 'для', 'это', 'the', 'a', 'of', 'in']);
  const candWords = candNorm.split(' ').filter(w => w.length > 2 && !stopWords.has(w));
  const targWords = targNorm.split(' ').filter(w => w.length > 2 && !stopWords.has(w));
  if (candWords.length === 0 || targWords.length === 0) return false;

  const common = candWords.filter(w => targWords.includes(w));
  return common.length >= Math.min(2, candWords.length) && common.length / candWords.length >= 0.6;
}

function addMovieToHistory(movieObj) {
  if (!movieObj || !movieObj.title) return;
  const { token } = getAuth();
  if (!token) return; // историю пишем только для авторизованных пользователей

  try {
    const key = getUserStorageKey('metflix_history_items');
    const raw = localStorage.getItem(key);
    let history = raw ? JSON.parse(raw) : [];
    history = history.filter(item => item.title.toLowerCase() !== movieObj.title.toLowerCase());
    history.unshift({
      id: movieObj.id || null,
      kpId: movieObj.kpId || null,
      title: movieObj.title,
      poster: movieObj.poster || '',
      year: movieObj.year || '2026',
      ratingKp: String(movieObj.ratingKp || '7.5').replace(/^КП\s*/i, ''),
      type: movieObj.type || 'movies',
      genre: movieObj.genre || '',
      voice: movieObj.voice || ''
    });
    if (history.length > 30) history = history.slice(0, 30);
    localStorage.setItem(key, JSON.stringify(history));
  } catch {}
}

function applyMovieDetailsToDOM(movie, kpDetails = null) {
  const preset = getCatalogPreset(movie.title);
  const title = movie.title;
  const origTitle = kpDetails?.nameOriginal || kpDetails?.nameEn || preset?.orig || title;
  const year = movie.year || kpDetails?.year || '2026';
  const poster = movie.poster || kpDetails?.posterUrl || '';
  const ratingKp = movie.ratingKp || kpDetails?.ratingKinopoisk || '7.4';
  const ratingImdb = movie.ratingImdb || kpDetails?.ratingImdb || '7.2';

  const typeKey = (movie.type || 'movies').toLowerCase();
  const isSeries = typeKey === 'series' || typeKey === 'dorama' || kpDetails?.serial === true;
  const typeLabel = TYPE_MAP[typeKey] || (isSeries ? 'Сериалы' : 'Фильмы');

  const genresList = (movie.genre || '').split(/\s+/).filter(Boolean).length > 0
    ? (movie.genre || '').split(/\s+/).filter(Boolean).map(g => GENRE_MAP[g.toLowerCase()] || g)
    : (kpDetails?.genres?.map(g => g.genre.charAt(0).toUpperCase() + g.genre.slice(1)) || []);

  const voicesList = (movie.voice || '')
    .split(/\s+/)
    .filter(Boolean)
    .map(v => VOICE_MAP[v.toLowerCase()] || v);
  const voicesText = voicesList.length > 0 ? voicesList.join(', ') : 'Полный дубляж, HDrezka Studio';

  const rawDesc = (kpDetails?.description || kpDetails?.shortDescription || preset?.desc || '').replace(/\s+/g, ' ').trim();
  const genrePhrase = genresList.length ? genresList.map(g => g.toLowerCase()).join(', ') : 'драма';
  const description = rawDesc
    || `Художественный ${isSeries ? 'сериал' : 'фильм'} «${title}» (${year}) в жанре ${genrePhrase}. Смотреть онлайн в высоком качестве HD 1080p с русской озвучкой (${voicesText}).`;

  const countriesText = kpDetails?.countries?.length
    ? kpDetails.countries.map(c => c.country).join(', ')
    : (preset?.countries || (typeKey === 'dorama' ? 'Южная Корея' : 'США, Великобритания'));

  const durationText = kpDetails?.filmLength
    ? `${kpDetails.filmLength} мин.`
    : (isSeries ? '45 мин.' : '1 ч 50 мин.');

  const directorText = kpDetails?.director || preset?.director || 'Уточняется';
  const actorsText = kpDetails?.actors || preset?.actors || 'Основной актёрский состав';

  document.title = `${title} ${year} — MetFlix`;

  const bcTypeLink = document.querySelector('.breadcrumbs a[href="catalog.html"]');
  if (bcTypeLink) bcTypeLink.textContent = typeLabel;
  const bcTitleSpan = document.querySelector('.breadcrumbs span');
  if (bcTitleSpan) bcTitleSpan.textContent = title;

  const posterImg = document.querySelector('.poster-wrapper img');
  if (posterImg && poster) {
    posterImg.src = poster;
    posterImg.alt = `Постер ${title}`;
  }

  const movieTitleEl = document.querySelector('.movie-title');
  if (movieTitleEl) {
    movieTitleEl.innerHTML = `<span class="highlight-title">${title}</span> (${isSeries ? 'сериал ' : ''}${year}) смотреть онлайн`;
  }

  const bottomTitleEl = document.querySelector('.bottom-player-title');
  if (bottomTitleEl) {
    bottomTitleEl.textContent = `Смотреть ${isSeries ? 'сериал' : 'фильм'} ${title} онлайн`;
  }

  const descEl = document.querySelector('.movie-view-desc p');
  if (descEl) {
    descEl.textContent = description;
  }

  const origMainEl = document.querySelector('.specs-orig-main');
  if (origMainEl) origMainEl.textContent = origTitle;

  const kpBadgeEl = document.querySelector('.badge-score-kp');
  if (kpBadgeEl) kpBadgeEl.textContent = `КП ${ratingKp}`;

  const imdbBadgeEl = document.querySelector('.badge-score-imdb');
  if (imdbBadgeEl) imdbBadgeEl.textContent = `IMDb ${ratingImdb}`;

  document.querySelectorAll('.spec-col').forEach(col => {
    const label = col.querySelector('.spec-label')?.textContent.trim();
    const valEl = col.querySelector('.spec-value');
    if (!label || !valEl) return;

    if (label === 'Дата выхода') valEl.textContent = `${year} г.`;
    else if (label === 'Время') valEl.textContent = durationText;
    else if (label === 'Режиссер') valEl.textContent = directorText;
  });

  document.querySelectorAll('.specs-tags-row > div').forEach(row => {
    const label = row.querySelector('.spec-label')?.textContent.trim();
    if (label === 'Производство:') {
      const pill = row.querySelector('.tag-pill');
      if (pill) pill.textContent = countriesText;
    } else if (label === 'Жанры:') {
      const pills = row.querySelectorAll('.tag-pill');
      if (pills.length > 0 && genresList.length > 0) {
        pills.forEach((pill, idx) => {
          if (genresList[idx]) {
            pill.textContent = genresList[idx];
            pill.style.display = '';
          } else {
            pill.style.display = 'none';
          }
        });
      }
    } else if (label === 'Перевод:') {
      const voiceEl = row.querySelector('.spec-value-inline');
      if (voiceEl) voiceEl.textContent = voicesText;
    }
  });

  const specsPanel = document.querySelector('.specs-panel');
  if (specsPanel) {
    const actorsLabel = Array.from(specsPanel.querySelectorAll('strong')).find(
      s => s.textContent.trim().startsWith('В ролях актеры:')
    );
    if (actorsLabel && actorsLabel.parentElement) {
      actorsLabel.parentElement.innerHTML = `<strong style="color: #fff;">В ролях актеры:</strong> ${actorsText}`;
    }
  }

  const currentMoviePayload = {
    ...movie,
    title,
    year,
    poster,
    ratingKp,
    ratingImdb
  };

  addMovieToHistory(currentMoviePayload);

  let btn = document.getElementById('detail-watchlist-btn');
  if (!btn) {
    btn = document.createElement('button');
    btn.id = 'detail-watchlist-btn';
    btn.type = 'button';
    btn.className = 'btn-action';

    const rightGroup = document.querySelector('.status-group-right');
    if (rightGroup) {
      rightGroup.insertBefore(btn, rightGroup.firstChild);
    }
  }

  if (isInWatchlist(title)) {
    markButtonAsAdded(btn);
  } else {
    btn.disabled = false;
    btn.textContent = '+ Смотреть позже';
    btn.onclick = () => {
      if (btn.disabled) return;
      addMovieObjectToWatchlist(currentMoviePayload);
      markButtonAsAdded(btn);
    };
  }
}

async function translateToRussian(text) {
  if (!text) return '';
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=ru&dt=t&q=${encodeURIComponent(text)}`;
    const res = await fetch(url);
    if (!res.ok) return '';
    const data = await res.json();
    return (data?.[0] || []).map(part => part[0]).join('').trim();
  } catch {
    return '';
  }
}

async function fetchExternalSummaryFallback(title, origTitle = '', isSeries = false, targetYear = 0) {
  const queries = buildSearchQueries(title);
  if (origTitle && origTitle.toLowerCase() !== title.toLowerCase()) {
    queries.push(origTitle.trim());
  }

  // 1. Поиск в TVMaze API для сериалов (с проверкой года)
  if (isSeries) {
    for (const q of queries) {
      try {
        const res = await fetch(`https://api.tvmaze.com/singlesearch/shows?q=${encodeURIComponent(q)}`);
        if (!res.ok) continue;
        const show = await res.json();
        const showYear = parseInt((show?.premiered || '').slice(0, 4), 10) || 0;
        if (targetYear && showYear && Math.abs(showYear - targetYear) > 2) continue;

        const cleanSummary = (show?.summary || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
        if (cleanSummary.length > 40) {
          const shortEn = cleanSummary.length > 420 ? `${cleanSummary.slice(0, 417).trim()}...` : cleanSummary;
          const translated = await translateToRussian(shortEn);
          if (translated) return translated;
        }
      } catch {}
    }
  }

  // 2. Поиск в русской Википедии со строгой проверкой года выпуска и извлечением именно сюжета
  for (const q of queries) {
    try {
      const suffix = isSeries ? 'сериал' : 'фильм';
      const searchStr = targetYear ? `${q} ${suffix} ${targetYear}` : `${q} ${suffix}`;
      const searchUrl = `https://ru.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(searchStr)}&srlimit=5&format=json&origin=*`;
      const searchRes = await fetch(searchUrl);
      if (!searchRes.ok) continue;
      const searchData = await searchRes.json();

      const matchedPage = (searchData?.query?.search || []).find(r => {
        const cleanPageTitle = r.title.replace(/\s*\(.*?\)/g, '');
        if (!isRelevantTitleMatch(cleanPageTitle, q)) return false;
        if (targetYear) {
          const hay = `${r.title} ${r.snippet}`.replace(/<[^>]+>/g, '');
          const yearsInText = (hay.match(/\b(19\d{2}|20\d{2})\b/g) || []).map(Number);
          if (yearsInText.length > 0 && !yearsInText.some(y => Math.abs(y - targetYear) <= 1)) {
            return false;
          }
        }
        return true;
      });
      if (!matchedPage) continue;

      const extractUrl = `https://ru.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&format=json&origin=*&pageids=${matchedPage.pageid}`;
      const extractRes = await fetch(extractUrl);
      if (!extractRes.ok) continue;
      const extractData = await extractRes.json();
      const fullText = extractData?.query?.pages?.[matchedPage.pageid]?.extract || '';
      if (!fullText || fullText.toLowerCase().includes('может означать')) continue;

      const plotMatch = fullText.match(/==+\s*(?:Сюжет|Синопсис|Описание)\s*==+\s*([\s\S]*?)(?:\n==|$)/i);
      let chosenText = plotMatch ? plotMatch[1] : fullText.split('\n==')[0];
      chosenText = chosenText.replace(/\s+/g, ' ').trim();

      if (chosenText.length > 50) {
        return chosenText.length > 440 ? `${chosenText.slice(0, 437).trim()}...` : chosenText;
      }
    } catch {}
  }

  // 3. Поиск в английской Википедии по оригинальному названию + автоперевод
  const enQuery = (origTitle || '').trim();
  if (enQuery && enQuery.length >= 3) {
    try {
      const searchStr = targetYear ? `${enQuery} film ${targetYear}` : `${enQuery} film`;
      const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(searchStr)}&srlimit=3&format=json&origin=*`;
      const searchRes = await fetch(searchUrl);
      if (searchRes.ok) {
        const searchData = await searchRes.json();
        const page = (searchData?.query?.search || [])[0];
        if (page) {
          const extractUrl = `https://en.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&format=json&origin=*&pageids=${page.pageid}`;
          const extractRes = await fetch(extractUrl);
          if (extractRes.ok) {
            const extractData = await extractRes.json();
            const fullText = extractData?.query?.pages?.[page.pageid]?.extract || '';
            const plotMatch = fullText.match(/==+\s*Plot\s*==+\s*([\s\S]*?)(?:\n==|$)/i);
            const rawEn = (plotMatch ? plotMatch[1] : fullText.split('\n==')[0]).replace(/\s+/g, ' ').trim();
            if (rawEn.length > 50) {
              const shortEn = rawEn.length > 420 ? `${rawEn.slice(0, 417).trim()}...` : rawEn;
              const translated = await translateToRussian(shortEn);
              if (translated) return translated;
            }
          }
        }
      }
    } catch {}
  }

  return '';
}

async function fetchKinopoiskDetailsForMovie(movie) {
  let details = {};
  let searchFallbackDesc = '';
  const preset = getCatalogPreset(movie.title);
  const targetYear = parseInt(String(movie.year || '').trim(), 10) || 0;
  const typeKey = (movie.type || 'movies').toLowerCase();
  const expectSeries = typeKey === 'series' || typeKey === 'dorama';

  try {
    if (KP_API_KEY && KP_API_KEY !== 'СЮДА_ВСТАВЬ_КЛЮЧ_КИНОПОИСКА') {
      let filmId = movie.kpId;

      if (!filmId) {
        const queries = buildSearchQueries(movie.title);
        if (preset?.orig) queries.push(preset.orig);

        for (const q of queries) {
          const searchUrl = `https://kinopoiskapiunofficial.tech/api/v2.1/films/search-by-keyword?keyword=${encodeURIComponent(q)}&page=1`;
          const searchRes = await fetch(searchUrl, {
            headers: { 'X-API-KEY': KP_API_KEY, 'Content-Type': 'application/json' }
          });

          if (!searchRes.ok) continue;
          const searchData = await searchRes.json();
          const films = searchData.films || [];

          const relevant = films.filter(f =>
            isRelevantTitleMatch(f.nameRu || f.nameEn || '', q)
          );

          if (relevant.length > 0) {
            const byType = relevant.filter(f => {
              const isKpSeries = f.type === 'TV_SERIES' || f.type === 'MINI_SERIES';
              return expectSeries ? isKpSeries : !isKpSeries;
            });
            const pool = byType.length > 0 ? byType : relevant;

            const bestMatch =
              (targetYear && pool.find(f => Math.abs(parseInt(f.year || '0', 10) - targetYear) <= 2 && f.description)) ||
              (targetYear && pool.find(f => Math.abs(parseInt(f.year || '0', 10) - targetYear) <= 2)) ||
              pool.find(f => f.description && f.description.trim()) ||
              pool[0];

            if (bestMatch) {
              filmId = bestMatch.filmId;
              if (bestMatch.description && bestMatch.description.trim()) {
                searchFallbackDesc = bestMatch.description.trim();
              }
              break;
            }
          }
        }
      }

      if (filmId) {
        const [filmRes, staffRes] = await Promise.all([
          fetch(`https://kinopoiskapiunofficial.tech/api/v2.2/films/${filmId}`, {
            headers: { 'X-API-KEY': KP_API_KEY, 'Content-Type': 'application/json' }
          }),
          fetch(`https://kinopoiskapiunofficial.tech/api/v1/staff?filmId=${filmId}`, {
            headers: { 'X-API-KEY': KP_API_KEY, 'Content-Type': 'application/json' }
          })
        ]);

        if (filmRes.ok) {
          details = await filmRes.json();
        }

        if (staffRes.ok) {
          const staff = await staffRes.json();
          const directors = staff.filter(p => p.professionKey === 'DIRECTOR').map(p => p.nameRu || p.nameEn).filter(Boolean);
          const actors = staff.filter(p => p.professionKey === 'ACTOR').slice(0, 4).map(p => p.nameRu || p.nameEn).filter(Boolean);
          if (directors.length) details.director = directors.slice(0, 2).join(', ');
          if (actors.length) details.actors = actors.join(', ');
        }
      }
    }

    const kpDesc = (details?.description && details.description.trim())
      || (details?.shortDescription && details.shortDescription.trim())
      || searchFallbackDesc
      || (preset?.desc || '');

    if (kpDesc) {
      details.description = kpDesc;
    } else {
      const origName = details?.nameOriginal || details?.nameEn || preset?.orig || '';
      const fallbackDesc = await fetchExternalSummaryFallback(movie.title, origName, expectSeries, targetYear);
      if (fallbackDesc) {
        details.description = fallbackDesc;
      }
    }

    if (Object.keys(details).length > 0) {
      saveKpCache(movie.title, details);
      applyMovieDetailsToDOM(movie, details);
    }
  } catch (err) {
    console.warn('Ошибка загрузки описания:', err);
  }
}

function renderMovieDetailImmediate() {
  if (!window.location.pathname.includes('moviecard.html')) return;

  try {
    const savedRaw = localStorage.getItem('metflix_selected_movie');
    if (savedRaw) {
      const movie = JSON.parse(savedRaw);
      if (movie?.title) {
        const cached = getKpCache()[movie.title.toLowerCase()] || null;
        applyMovieDetailsToDOM(movie, cached);
        fetchKinopoiskDetailsForMovie(movie);
      }
    }
  } finally {
    revealPageContent();
  }
}

// === 10. ДИНАМИЧЕСКАЯ ЗАГРУЗКА ПОДБОРОК С КИНОПОИСКА НА ГЛАВНОЙ ===
// === 10. ДИНАМИЧЕСКАЯ ЗАГРУЗКА ПОДБОРОК С КИНОПОИСКА НА ГЛАВНОЙ ===
function initHomeApiSections() {
  const legacyApiGrid = document.getElementById('api-movies-grid');
  if (legacyApiGrid) {
    const wrapper = legacyApiGrid.closest('section, .content-block');
    if (wrapper && wrapper.id !== 'profile-container') {
      wrapper.remove();
    }
  }

  const subBtns = Array.from(document.querySelectorAll('.sub-nav-buttons .sub-btn'));
  const sections = Array.from(document.querySelectorAll('.category-section'));
  if (subBtns.length === 0 && sections.length === 0) return;

  sections.forEach(sec => {
    const badge = sec.querySelector('.category-badge-btn');
    if (badge) {
      badge.style.pointerEvents = 'none';
      badge.style.cursor = 'default';
      badge.removeAttribute('onclick');
    }
  });

  function isRussianFilm(film) {
    const countries = film.countries || [];
    return countries.some(c => {
      const name = (c.country || '').toLowerCase();
      return name === 'россия' || name === 'ссср';
    });
  }

  function hasValidPoster(film) {
    const url = (film.posterUrlPreview || film.posterUrl || '').toLowerCase();
    if (!url || !url.startsWith('http')) return false;
    if (url.includes('no-poster') || url.includes('noposter')) return false;
    return true;
  }

  function mapKpGenre(genresArr) {
    if (!Array.isArray(genresArr) || genresArr.length === 0) return 'drama';
    const g = (genresArr[0].genre || '').toLowerCase();
    if (g.includes('боевик')) return 'action';
    if (g.includes('комед')) return 'comedy';
    if (g.includes('триллер')) return 'thriller';
    if (g.includes('фантаст')) return 'scifi';
    if (g.includes('ужас')) return 'horror';
    if (g.includes('мелодрам')) return 'love';
    return 'drama';
  }

  function renderKpCardsToGrid(grid, films) {
    grid.innerHTML = films.slice(0, 6).map(film => {
      const kpId = film.kinopoiskId || film.filmId || '';
      const title = film.nameRu || film.nameOriginal || film.nameEn || 'Без названия';
      const poster = film.posterUrlPreview || film.posterUrl || POSTER_FALLBACK_SVG;
      const rating = film.ratingKinopoisk || film.ratingImdb || '7.8';
      const year = film.year || '2026';
      const isSeries = film.type === 'TV_SERIES' || film.type === 'MINI_SERIES';
      const type = isSeries ? 'series' : 'movies';
      const genre = mapKpGenre(film.genres);

      return `
        <div class="movie-card" data-kp-id="${kpId}" data-title="${title}" data-year="${year}" data-rating="${rating}" data-type="${type}" data-genre="${genre}" data-voice="dub hdrezka">
          <a href="moviecard.html" style="display:block; width:100%; height:100%; text-decoration:none; color:inherit;">
            <img src="${poster}" alt="${title}" loading="lazy" onerror="this.onerror=null;this.src=POSTER_FALLBACK_SVG;">
            <div class="movie-card-overlay">
              <h3>${title}</h3>
              <p style="font-size: 0.75rem; color: #4ade80; margin-top: 4px;">★ ${rating} · ${year}</p>
            </div>
          </a>
        </div>
      `;
    }).join('');
  }

  async function fetchKpList(urls, filterFn, cacheKey) {
    try {
      const cached = JSON.parse(localStorage.getItem(cacheKey) || 'null');
      if (Array.isArray(cached) && cached.length > 0) return cached;
    } catch {}

    let collected = [];
    for (const url of urls) {
      try {
        const res = await fetch(url, {
          headers: {
            'X-API-KEY': KP_API_KEY,
            'Content-Type': 'application/json'
          }
        });
        if (!res.ok) continue;
        const data = await res.json();
        const items = data.items || data.films || [];
        collected = collected.concat(items.filter(f => hasValidPoster(f) && filterFn(f)));
        if (collected.length >= 12) break;
      } catch {}
    }

    const seen = new Set();
    const unique = collected.filter(f => {
      const id = f.kinopoiskId || f.filmId || f.nameRu;
      if (!id || seen.has(id)) return false;
      seen.add(id);
      return true;
    });

    if (unique.length > 0) {
      localStorage.setItem(cacheKey, JSON.stringify(unique));
    }
    return unique;
  }

  const firstSection = sections[0];
  let topPanel = document.getElementById('top-api-showcase');
  if (!topPanel && firstSection) {
    topPanel = document.createElement('section');
    topPanel.id = 'top-api-showcase';
    topPanel.className = 'category-section';
    topPanel.style.display = 'none';
    topPanel.innerHTML = `
      <div class="category-nav-bar" style="justify-content: space-between; align-items: center;">
        <div style="display: flex; align-items: center; gap: 10px;">
          <span id="top-showcase-title" class="category-badge-btn" style="pointer-events: none; cursor: default;">ПОДБОРКА</span>
        </div>
        <button type="button" id="close-top-showcase-btn" class="category-filter-btn">✕ Вернуться к каталогу</button>
      </div>
      <div class="movies-grid" id="top-showcase-grid"></div>
    `;
    firstSection.parentNode.insertBefore(topPanel, firstSection);
  }

  let activeSubKey = null;

  function closeTopShowcase() {
    activeSubKey = null;
    subBtns.forEach(b => {
      b.style.borderColor = '';
      b.style.background = '';
    });
    if (topPanel) topPanel.style.display = 'none';
  }

  document.getElementById('close-top-showcase-btn')?.addEventListener('click', closeTopShowcase);

  const TOP_CONFIGS = {
    'топ': {
      title: 'ТОП-250 ЛУЧШИХ ФИЛЬМОВ',
      urls: ['https://kinopoiskapiunofficial.tech/api/v2.2/films/collections?type=TOP_250_MOVIES&page=1'],
      cacheKey: 'metflix_top_btn_top250_v2'
    },
    'подборки': {
      title: 'ЛУЧШИЕ СЕРИАЛЫ — ПОДБОРКА',
      urls: ['https://kinopoiskapiunofficial.tech/api/v2.2/films/collections?type=TOP_250_TV_SHOWS&page=1'],
      cacheKey: 'metflix_top_btn_series250_v2'
    },
    'недавние': {
      title: 'НЕДАВНИЕ ПРЕМЬЕРЫ',
      urls: [
        'https://kinopoiskapiunofficial.tech/api/v2.2/films/collections?type=CLOSES_RELEASES&page=1',
        'https://kinopoiskapiunofficial.tech/api/v2.2/films/collections?type=TOP_POPULAR_ALL&page=1'
      ],
      cacheKey: 'metflix_top_btn_recent_v2'
    }
  };

  subBtns.forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      const key = btn.textContent.trim().toLowerCase();

      if (activeSubKey === key) {
        closeTopShowcase();
        return;
      }

      const cfg = TOP_CONFIGS[key];
      if (!cfg || !topPanel) return;

      activeSubKey = key;
      subBtns.forEach(b => {
        b.style.borderColor = '';
        b.style.background = '';
      });
      btn.style.borderColor = 'var(--blue-primary)';
      btn.style.background = 'var(--bg-card-hover)';

      const titleEl = document.getElementById('top-showcase-title');
      const gridEl = document.getElementById('top-showcase-grid');
      if (titleEl) titleEl.textContent = cfg.title;
      topPanel.style.display = 'block';
      if (gridEl) gridEl.innerHTML = '<div class="api-status-box" style="grid-column: 1 / -1;">Загрузка подборки с Кинопоиска...</div>';

      const films = await fetchKpList(cfg.urls, () => true, cfg.cacheKey);
      if (activeSubKey !== key) return;

      if (gridEl) {
        if (films.length > 0) {
          renderKpCardsToGrid(gridEl, films);
        } else {
          showNetworkError(gridEl, () => {
            activeSubKey = null;
            btn.click();
          });
        }
      }
    });
  });

  sections.forEach((sec, idx) => {
    const badgeText = (sec.querySelector('.category-badge-btn')?.textContent || '').toLowerCase();
    const isRussianSection = badgeText.includes('русск');
    const grid = sec.querySelector('.movies-grid');
    const filterBtns = Array.from(sec.querySelectorAll('.category-filter-btn'));
    if (!grid || filterBtns.length === 0) return;

    const initialHTML = grid.innerHTML;
    let activeFilterKey = null;

    filterBtns.forEach(b => b.classList.remove('active'));

    const sectionEndpoints = isRussianSection
      ? {
          'последние': {
            urls: [
              'https://kinopoiskapiunofficial.tech/api/v2.2/films?countries=34&order=YEAR&type=ALL&ratingFrom=6&yearFrom=2024&yearTo=2026&page=1',
              'https://kinopoiskapiunofficial.tech/api/v2.2/films?countries=34&order=YEAR&type=ALL&ratingFrom=6&yearFrom=2023&yearTo=2026&page=2'
            ],
            filter: isRussianFilm,
            cacheKey: `metflix_sec_ru_latest_v2_${idx}`
          },
          'популярные': {
            urls: [
              'https://kinopoiskapiunofficial.tech/api/v2.2/films?countries=34&order=NUM_VOTE&type=ALL&ratingFrom=6&yearFrom=2020&page=1'
            ],
            filter: isRussianFilm,
            cacheKey: `metflix_sec_ru_popular_v2_${idx}`
          },
          'по рейтингу': {
            urls: [
              'https://kinopoiskapiunofficial.tech/api/v2.2/films?countries=34&order=RATING&type=ALL&ratingFrom=7.5&yearFrom=2018&page=1'
            ],
            filter: isRussianFilm,
            cacheKey: `metflix_sec_ru_rating_v2_${idx}`
          }
        }
      : {
          'последние': {
            urls: [
              'https://kinopoiskapiunofficial.tech/api/v2.2/films/collections?type=CLOSES_RELEASES&page=1',
              'https://kinopoiskapiunofficial.tech/api/v2.2/films?order=NUM_VOTE&type=ALL&ratingFrom=6.5&yearFrom=2025&yearTo=2026&page=1'
            ],
            filter: f => !isRussianFilm(f),
            cacheKey: `metflix_sec_foreign_latest_v2_${idx}`
          },
          'популярные': {
            urls: [
              'https://kinopoiskapiunofficial.tech/api/v2.2/films/collections?type=TOP_POPULAR_ALL&page=1',
              'https://kinopoiskapiunofficial.tech/api/v2.2/films/collections?type=TOP_POPULAR_ALL&page=2'
            ],
            filter: f => !isRussianFilm(f),
            cacheKey: `metflix_sec_foreign_popular_v2_${idx}`
          },
          'по рейтингу': {
            urls: [
              'https://kinopoiskapiunofficial.tech/api/v2.2/films/collections?type=TOP_250_MOVIES&page=1',
              'https://kinopoiskapiunofficial.tech/api/v2.2/films?order=RATING&type=ALL&ratingFrom=8&yearFrom=2018&page=1'
            ],
            filter: f => !isRussianFilm(f),
            cacheKey: `metflix_sec_foreign_rating_v2_${idx}`
          }
        };

    filterBtns.forEach(btn => {
      btn.addEventListener('click', async (e) => {
        e.preventDefault();
        const tabKey = btn.textContent.trim().toLowerCase();

        if (activeFilterKey === tabKey) {
          activeFilterKey = null;
          filterBtns.forEach(b => b.classList.remove('active'));
          grid.innerHTML = initialHTML;
          return;
        }

        const cfg = sectionEndpoints[tabKey];
        if (!cfg) return;

        activeFilterKey = tabKey;
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        grid.innerHTML = '<div class="api-status-box" style="grid-column: 1 / -1;">Загрузка подборки с Кинопоиска...</div>';
        const films = await fetchKpList(cfg.urls, cfg.filter, cfg.cacheKey);

        if (activeFilterKey !== tabKey) return;

        if (films.length > 0) {
          renderKpCardsToGrid(grid, films);
        } else {
          showNetworkError(grid, () => {
            activeFilterKey = null;
            btn.click();
          });
        }
      });
    });
  });
}

// === КАРУСЕЛЬ «СЕЙЧАС СМОТРЯТ НА METFLIX» (СТРЕЛКИ + ФИЛЬТРАЦИЯ ПО ТИПАМ) ===
function initTrendingCarousel() {
  const headings = Array.from(document.querySelectorAll('h1, h2, h3, .section-title'));
  const targetHeading = headings.find(h => h.textContent.toLowerCase().includes('сейчас смотрят'));
  if (!targetHeading) return;

  const section = targetHeading.closest('section, .content-block, .trending-section')
    || targetHeading.parentElement?.parentElement;
  if (!section) return;

  const firstCard = section.querySelector('.movie-card');
  const cardsContainer = firstCard ? firstCard.parentElement : null;
  if (!cardsContainer) return;

  const headerBar = targetHeading.parentElement;
  const tabBtns = Array.from(
    (headerBar || section).querySelectorAll('button, .tab-btn, .category-filter-btn')
  ).filter(el => !cardsContainer.contains(el) && el !== cardsContainer.previousElementSibling && el !== cardsContainer.nextElementSibling);

  let prevBtn = cardsContainer.previousElementSibling;
  let nextBtn = cardsContainer.nextElementSibling;

  if (!prevBtn || !nextBtn) {
    const candidates = Array.from(section.querySelectorAll('button, .arrow-btn, .carousel-arrow, [class*="prev"], [class*="next"], [class*="arrow"]'))
      .filter(el => !tabBtns.includes(el) && !cardsContainer.contains(el));
    if (candidates.length >= 2) {
      prevBtn = prevBtn || candidates[0];
      nextBtn = nextBtn || candidates[candidates.length - 1];
    }
  }

  const viewport = cardsContainer.parentElement;
  if (viewport) {
    viewport.style.overflow = 'hidden';
  }

  const GAP = 16;
  let currentIndex = 0;

  function getVisibleCardsCount() {
    if (window.innerWidth <= 600) return 2;
    if (window.innerWidth <= 992) return 3;
    return 6;
  }

  function setupTrackLayout() {
    const visibleCount = getVisibleCardsCount();
    const totalGap = GAP * (visibleCount - 1);

    cardsContainer.style.setProperty('display', 'flex', 'important');
    cardsContainer.style.setProperty('flex-wrap', 'nowrap', 'important');
    cardsContainer.style.setProperty('gap', `${GAP}px`, 'important');
    cardsContainer.style.setProperty('transition', 'transform 0.35s ease', 'important');
    cardsContainer.style.setProperty('transform', 'translateX(0px)', 'important');
    cardsContainer.style.setProperty('width', '100%', 'important');

    const cards = Array.from(cardsContainer.querySelectorAll('.movie-card'));
    cards.forEach(card => {
      card.style.setProperty('flex', `0 0 calc((100% - ${totalGap}px) / ${visibleCount})`, 'important');
      card.style.setProperty('max-width', `calc((100% - ${totalGap}px) / ${visibleCount})`, 'important');
      card.style.setProperty('min-width', '0', 'important');
    });
  }

  function updateCarouselPosition() {
    const cards = Array.from(cardsContainer.querySelectorAll('.movie-card'));
    if (cards.length === 0) return;
    const step = cards[0].getBoundingClientRect().width + GAP;
    cardsContainer.style.setProperty('transform', `translateX(-${currentIndex * step}px)`, 'important');
  }

  function moveCarousel(dir) {
    const cards = Array.from(cardsContainer.querySelectorAll('.movie-card'));
    const visibleCount = getVisibleCardsCount();
    const maxIndex = Math.max(0, cards.length - visibleCount);
    if (maxIndex === 0) return;

    if (dir > 0) {
      currentIndex = currentIndex >= maxIndex ? 0 : currentIndex + 1;
    } else {
      currentIndex = currentIndex <= 0 ? maxIndex : currentIndex - 1;
    }
    updateCarouselPosition();
  }


  if (prevBtn) {
    prevBtn.style.cursor = 'pointer';
    prevBtn.style.zIndex = '5';
    prevBtn.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      moveCarousel(-1);
    };
  }

  if (nextBtn) {
    nextBtn.style.cursor = 'pointer';
    nextBtn.style.zIndex = '5';
    nextBtn.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      moveCarousel(1);
    };
  }

  window.addEventListener('resize', () => { currentIndex = 0; setupTrackLayout(); });

  const initialMoviesHTML = cardsContainer.innerHTML;
  setupTrackLayout();

  const TAB_API_CONFIG = {
    'фильмы': {
      typeCode: 'movies',
      url: 'https://kinopoiskapiunofficial.tech/api/v2.2/films/collections?type=TOP_POPULAR_MOVIES&page=1',
      cacheKey: 'metflix_carousel_movies_v2'
    },
    'сериалы': {
      typeCode: 'series',
      url: 'https://kinopoiskapiunofficial.tech/api/v2.2/films?type=TV_SERIES&order=NUM_VOTE&ratingFrom=7&yearFrom=2020&page=1',
      cacheKey: 'metflix_carousel_series_v2'
    },
    'мультфильмы': {
      typeCode: 'cartoons',
      url: 'https://kinopoiskapiunofficial.tech/api/v2.2/films?genres=18&order=NUM_VOTE&ratingFrom=7&yearFrom=2018&page=1',
      cacheKey: 'metflix_carousel_cartoons_v2'
    },
    'аниме': {
      typeCode: 'anime',
      url: 'https://kinopoiskapiunofficial.tech/api/v2.2/films?genres=24&order=NUM_VOTE&ratingFrom=7&yearFrom=2018&page=1',
      cacheKey: 'metflix_carousel_anime_v2'
    },
    'дорамы': {
      typeCode: 'dorama',
      url: 'https://kinopoiskapiunofficial.tech/api/v2.2/films?countries=49&type=TV_SERIES&order=NUM_VOTE&ratingFrom=7&yearFrom=2018&page=1',
      cacheKey: 'metflix_carousel_dorama_v2'
    }
  };

  function buildCarouselCardsHTML(films, typeCode) {
    return films
      .filter(f => {
        const u = (f.posterUrlPreview || f.posterUrl || '').toLowerCase();
        return u.startsWith('http') && !u.includes('no-poster') && !u.includes('noposter');
      })
      .slice(0, 12)
      .map(film => {
        const kpId = film.kinopoiskId || film.filmId || '';
        const title = film.nameRu || film.nameOriginal || film.nameEn || 'Без названия';
        const poster = film.posterUrlPreview || film.posterUrl || POSTER_FALLBACK_SVG;
        const rating = film.ratingKinopoisk || film.ratingImdb || '7.8';
        const year = film.year || '2026';

        return `
          <div class="movie-card" data-kp-id="${kpId}" data-title="${title}" data-year="${year}" data-rating="${rating}" data-type="${typeCode}" data-genre="drama" data-voice="dub hdrezka">
            <a href="moviecard.html" style="display:block; width:100%; height:100%; text-decoration:none; color:inherit;">
              <img src="${poster}" alt="${title}" loading="lazy" onerror="this.onerror=null;this.src=POSTER_FALLBACK_SVG;">
              <div class="movie-card-overlay">
                <h3>${title}</h3>
                <p style="font-size: 0.75rem; color: #4ade80; margin-top: 4px;">★ ${rating} · ${year}</p>
              </div>
            </a>
          </div>
        `;
      })
      .join('');
  }

  async function fetchTypeFilms(cfg) {
    try {
      const cached = JSON.parse(localStorage.getItem(cfg.cacheKey) || 'null');
      if (Array.isArray(cached) && cached.length > 0) return cached;
    } catch {}

    const res = await fetch(cfg.url, {
      headers: {
        'X-API-KEY': KP_API_KEY,
        'Content-Type': 'application/json'
      }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const films = data.items || data.films || [];
    if (films.length > 0) {
      localStorage.setItem(cfg.cacheKey, JSON.stringify(films));
    }
    return films;
  }

  let activeTabKey = 'фильмы';

  async function selectCategoryTab(tabKey, isInitialLoad = false) {
    const cfg = TAB_API_CONFIG[tabKey];
    if (!cfg) return;

    activeTabKey = tabKey;
    currentIndex = 0;

    if (!isInitialLoad) {
      cardsContainer.innerHTML = '<div class="api-status-box" style="width: 100%; text-align: center;">Загрузка подборки с Кинопоиска...</div>';
    }

    try {
      const films = await fetchTypeFilms(cfg);
      if (activeTabKey !== tabKey) return;

      if (films.length > 0) {
        const apiHTML = buildCarouselCardsHTML(films, cfg.typeCode);
        cardsContainer.innerHTML = isInitialLoad ? (initialMoviesHTML + apiHTML) : apiHTML;
        setupTrackLayout();
      } else if (!isInitialLoad) {
        cardsContainer.innerHTML = initialMoviesHTML;
        setupTrackLayout();
      }
    } catch {
      if (!isInitialLoad) {
        cardsContainer.innerHTML = initialMoviesHTML;
        setupTrackLayout();
      }
    }
  }

  tabBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const key = btn.textContent.trim().toLowerCase();
      if (!TAB_API_CONFIG[key]) return;

      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      selectCategoryTab(key, false);
    });
  });

  selectCategoryTab('фильмы', true);
}

// === 11. СИСТЕМА ЛАЙКОВ, ДИЗЛАЙКОВ И ПОЛОСКИ (.rating-line-fill) ===
function initMovieRatingWidget() {
  if (!window.location.pathname.includes('moviecard.html')) return;

  const likeBtn = document.querySelector('.rating-val-like');
  const dislikeBtn = document.querySelector('.rating-val-dislike');
  const lineFill = document.querySelector('.rating-line-fill');

  if (!likeBtn || !dislikeBtn || !lineFill) return;

  const likeSpan = likeBtn.querySelector('span');
  const dislikeSpan = dislikeBtn.querySelector('span');

  [likeBtn, dislikeBtn].forEach(btn => {
    btn.style.outline = 'none';
    btn.style.boxShadow = 'none';
    btn.style.background = 'transparent';
    btn.style.border = 'none';
  });

  lineFill.style.transition = 'width 0.3s ease';

  let movieKey = 'default_movie';
  try {
    const saved = JSON.parse(localStorage.getItem('metflix_selected_movie') || '{}');
    if (saved.title) movieKey = saved.title.trim().toLowerCase();
  } catch {}

  function getVotesStore() {
    try {
      return JSON.parse(localStorage.getItem(getUserStorageKey('metflix_votes_store')) || '{}');
    } catch {
      return {};
    }
  }

  function saveVotesStore(store) {
    localStorage.setItem(getUserStorageKey('metflix_votes_store'), JSON.stringify(store));
  }

  const store = getVotesStore();
  if (!store[movieKey]) {
    store[movieKey] = { likes: 0, dislikes: 0, userVote: null };
  }

  function updateRatingUI() {
    const state = store[movieKey];
    const total = state.likes + state.dislikes;
    const greenPercent = total === 0 ? 50 : Math.round((state.likes / total) * 100);

    if (likeSpan) likeSpan.textContent = String(state.likes);
    if (dislikeSpan) dislikeSpan.textContent = String(state.dislikes);

    lineFill.style.width = `${greenPercent}%`;
  }

  likeBtn.addEventListener('click', (e) => {
    e.preventDefault();
    likeBtn.blur();
    const state = store[movieKey];

    if (state.userVote === 'like') {
      state.likes = Math.max(0, state.likes - 1);
      state.userVote = null;
    } else {
      if (state.userVote === 'dislike') {
        state.dislikes = Math.max(0, state.dislikes - 1);
      }
      state.likes += 1;
      state.userVote = 'like';
    }

    saveVotesStore(store);
    updateRatingUI();
  });

  dislikeBtn.addEventListener('click', (e) => {
    e.preventDefault();
    dislikeBtn.blur();
    const state = store[movieKey];

    if (state.userVote === 'dislike') {
      state.dislikes = Math.max(0, state.dislikes - 1);
      state.userVote = null;
    } else {
      if (state.userVote === 'like') {
        state.likes = Math.max(0, state.likes - 1);
      }
      state.dislikes += 1;
      state.userVote = 'dislike';
    }

    saveVotesStore(store);
    updateRatingUI();
  });

  updateRatingUI();
}

// === 12. СТАТУСЫ ПРОСМОТРА («Хочу посмотреть», «Смотрю», «Просмотрено», «Не интересно») ===
function getMovieStatusesStore() {
  try {
    return JSON.parse(localStorage.getItem(getUserStorageKey('metflix_movie_statuses')) || '{}');
  } catch {
    return {};
  }
}

function saveMovieStatusesStore(data) {
  localStorage.setItem(getUserStorageKey('metflix_movie_statuses'), JSON.stringify(data));
}

function initStatusButtons() {
  if (!window.location.pathname.includes('moviecard.html')) return;

  const statusBtns = Array.from(document.querySelectorAll('.status-group-left .btn-action'));
  const historyBtn = Array.from(document.querySelectorAll('.status-group-right .btn-action')).find(
    b => b.textContent.trim().toLowerCase().includes('история')
  );

  if (historyBtn) {
    historyBtn.onclick = () => {
      window.location.href = 'profile.html?tab=history';
    };
  }

  if (statusBtns.length === 0) return;

  let currentMovie = null;
  try {
    currentMovie = JSON.parse(localStorage.getItem('metflix_selected_movie') || 'null');
  } catch {}
  if (!currentMovie?.title) return;

  const movieKey = currentMovie.title.trim().toLowerCase();

  const STATUS_STYLES = {
    'хочу посмотреть': { bg: 'rgba(37, 99, 235, 0.22)', border: '#3b82f6', color: '#93c5fd' },
    'смотрю':          { bg: 'rgba(14, 165, 233, 0.22)', border: '#0ea5e9', color: '#7dd3fc' },
    'просмотрено':     { bg: 'rgba(34, 197, 94, 0.22)',  border: '#22c55e', color: '#86efac' },
    'не интересно':    { bg: 'rgba(239, 68, 68, 0.22)',  border: '#ef4444', color: '#fca5a5' }
  };

  function renderStatusUI() {
    const statuses = getMovieStatusesStore();
    const record = statuses[movieKey];
    const activeStatus = typeof record === 'string' ? record : (record?.status || null);

    statusBtns.forEach(btn => {
      const label = btn.textContent.trim().toLowerCase();
      btn.style.outline = 'none';
      if (activeStatus === label && STATUS_STYLES[label]) {
        btn.style.background = STATUS_STYLES[label].bg;
        btn.style.borderColor = STATUS_STYLES[label].border;
        btn.style.color = STATUS_STYLES[label].color;
      } else {
        btn.style.background = '';
        btn.style.borderColor = '';
        btn.style.color = '';
      }
    });
  }

  statusBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      btn.blur();
      const label = btn.textContent.trim().toLowerCase();
      const statuses = getMovieStatusesStore();
      const existing = statuses[movieKey];
      const currentStatus = typeof existing === 'string' ? existing : (existing?.status || null);

      if (currentStatus === label) {
        delete statuses[movieKey];
        saveMovieStatusesStore(statuses);
        showToast(`Статус «${btn.textContent.trim()}» снят`);
      } else {
        statuses[movieKey] = {
          status: label,
          movie: {
            id: currentMovie.id || null,
            kpId: currentMovie.kpId || null,
            title: currentMovie.title,
            poster: currentMovie.poster || '',
            year: currentMovie.year || '2026',
            ratingKp: String(currentMovie.ratingKp || '7.5').replace(/^КП\s*/i, ''),
            type: currentMovie.type || 'movies',
            genre: currentMovie.genre || '',
            voice: currentMovie.voice || ''
          }
        };
        saveMovieStatusesStore(statuses);
        showToast(`Сохранено в профиль → «${btn.textContent.trim()}»`);
      }

      renderStatusUI();
    });
  });

  renderStatusUI();
}

// === 13. ЛИЧНЫЙ ПРОФИЛЬ ПОЛЬЗОВАТЕЛЯ (profile.html) ===
function initProfilePage() {
  if (!window.location.pathname.includes('profile.html')) return;

  const guestView = document.getElementById('profile-guest-view');
  const userView = document.getElementById('profile-user-view');
  if (!guestView || !userView) return;

  const { token, username, email } = getAuth();

  if (!token || !username) {
    guestView.style.display = 'block';
    userView.style.display = 'none';
    return;
  }

  guestView.style.display = 'none';
  userView.style.display = 'block';

  document.querySelector('#profile-tabs [data-tab="watchlist"]')?.remove();

  const avatarEl = document.getElementById('profile-avatar');
  const nameEl = document.getElementById('profile-username');
  const emailEl = document.getElementById('profile-email');
  const logoutBtn = document.getElementById('profile-logout-btn');

  if (avatarEl) avatarEl.textContent = username.charAt(0).toUpperCase();
  if (nameEl) nameEl.textContent = username;
  if (emailEl) emailEl.textContent = email || 'Аккаунт MetFlix';
  if (logoutBtn) logoutBtn.onclick = logout;

  function getListByTab(tabName) {
    if (tabName === 'history') {
      try {
        return JSON.parse(localStorage.getItem(getUserStorageKey('metflix_history_items')) || '[]');
      } catch {
        return [];
      }
    }
    const statuses = getMovieStatusesStore();
    return Object.values(statuses)
      .filter(entry => entry && typeof entry === 'object' && entry.status === tabName && entry.movie)
      .map(entry => entry.movie);
  }

  function renderStats() {
    const statsRow = document.getElementById('profile-stats-row');
    if (!statsRow) return;

    const categories = [
      { key: 'хочу посмотреть', label: 'Хочу посмотреть', color: '#60a5fa' },
      { key: 'смотрю', label: 'Смотрю', color: '#38bdf8' },
      { key: 'просмотрено', label: 'Просмотрено', color: '#4ade80' },
      { key: 'не интересно', label: 'Не интересно', color: '#f87171' },
      { key: 'history', label: 'История', color: '#cbd5e1' }
    ];

    statsRow.innerHTML = categories.map(cat => {
      const count = getListByTab(cat.key).length;
      return `
        <div style="background: var(--bg-card); border: 1px solid var(--border-dark); border-radius: 6px; padding: 12px 14px; text-align: center;">
          <div style="font-size: 1.4rem; font-weight: 900; color: ${cat.color};">${count}</div>
          <div style="font-size: 0.78rem; color: var(--text-gray); font-weight: 600; margin-top: 2px;">${cat.label}</div>
        </div>
      `;
    }).join('');
  }

  let activeTab = new URLSearchParams(window.location.search).get('tab') || 'хочу посмотреть';
  if (activeTab === 'watchlist') activeTab = 'хочу посмотреть';

  const tabButtons = Array.from(document.querySelectorAll('#profile-tabs .tab-btn'));

  function renderProfileMovies(tabName) {
    activeTab = tabName;
    tabButtons.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tabName);
    });

    renderStats();

    const grid = document.getElementById('profile-movies-grid');
    if (!grid) return;

    const items = getListByTab(tabName);
    if (items.length === 0) {
      grid.innerHTML = '<p style="color: var(--text-gray); grid-column: 1 / -1;">В этом разделе пока нет фильмов.</p>';
      return;
    }

    grid.innerHTML = items.map(movie => `
      <div class="movie-card" data-id="${movie.id || ''}" data-kp-id="${movie.kpId || ''}" data-title="${movie.title}" data-year="${movie.year || ''}" data-rating="${movie.ratingKp || ''}" data-type="${movie.type || ''}" data-genre="${movie.genre || ''}" data-voice="${movie.voice || ''}" style="height: 300px; cursor: pointer;">
        <a href="moviecard.html" style="display:block; width:100%; height:100%; text-decoration:none; color:inherit;">
          <img src="${resolvePosterUrl(movie.poster, movie.title)}" alt="${movie.title}" onerror="this.onerror=null;this.src=POSTER_FALLBACK_SVG;">
          <div class="movie-card-overlay">
            <h3>${movie.title}</h3>
            <p style="font-size: 0.75rem; color: #4ade80; margin: 4px 0;">★ ${movie.ratingKp || '7.5'}</p>
            <button type="button" class="tab-btn profile-remove-btn" style="width: 100%; margin-top: 6px;">Убрать</button>
          </div>
        </a>
      </div>
    `).join('');

    grid.querySelectorAll('.profile-remove-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const card = btn.closest('.movie-card');
        const title = card?.dataset.title || '';

        if (tabName === 'history') {
          try {
            const histKey = getUserStorageKey('metflix_history_items');
            const hist = JSON.parse(localStorage.getItem(histKey) || '[]')
              .filter(h => h.title.toLowerCase() !== title.toLowerCase());
            localStorage.setItem(histKey, JSON.stringify(hist));
            showToast(`«${title}» удалён из истории`);
          } catch {}
        } else {
          const statuses = getMovieStatusesStore();
          delete statuses[title.trim().toLowerCase()];
          saveMovieStatusesStore(statuses);
          showToast(`«${title}» убран из раздела`);
        }

        renderProfileMovies(activeTab);
      });
    });
  }

  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      renderProfileMovies(btn.dataset.tab);
    });
  });

  renderProfileMovies(activeTab);
}


// === 14. МГНОВЕННАЯ ИНИЦИАЛИЗАЦИЯ ===
function renderMovieDetailImmediate() {
  if (!window.location.pathname.includes('moviecard.html')) return;

  try {
    const savedRaw = localStorage.getItem('metflix_selected_movie');
    if (savedRaw) {
      const movie = JSON.parse(savedRaw);
      if (movie?.title) {
        const cached = getKpCache()[movie.title.toLowerCase()] || null;
        applyMovieDetailsToDOM(movie, cached);
      }
    }
  } finally {
    revealPageContent();
  }
}

(function fixMobileCarousel() {
  let slideIndex = 0;

  function getVisibleCount() {
    return window.innerWidth <= 768 ? 2 : 6;
  }

  function applySlidePosition() {
    const track = document.querySelector('.slider-movies-track');
    if (!track) return;
    const cards = Array.from(track.querySelectorAll('.movie-card'));
    if (cards.length === 0) return;

    const visible = getVisibleCount();
    const maxIdx = Math.max(0, cards.length - visible);
    if (slideIndex > maxIdx) slideIndex = 0;
    if (slideIndex < 0) slideIndex = maxIdx;

    const gap = window.innerWidth <= 768 ? 10 : 12;
    const cardWidth = cards[0].getBoundingClientRect().width;
    const offset = slideIndex * (cardWidth + gap);
    track.style.setProperty('transform', `translateX(-${offset}px)`, 'important');
  }

  function bindArrows() {
    const container = document.querySelector('.slider-container');
    if (!container) return;
    const arrows = container.querySelectorAll('.slider-arrow');
    if (arrows.length < 2) return;

    arrows.forEach((btn, idx) => {
      const clone = btn.cloneNode(true);
      btn.parentNode.replaceChild(clone, btn);
      clone.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const track = document.querySelector('.slider-movies-track');
        if (!track) return;
        const cards = track.querySelectorAll('.movie-card');
        const visible = getVisibleCount();
        const maxIdx = Math.max(0, cards.length - visible);
        if (maxIdx === 0) return;

        if (idx === 0) {
          slideIndex = slideIndex <= 0 ? maxIdx : slideIndex - 1;
        } else {
          slideIndex = slideIndex >= maxIdx ? 0 : slideIndex + 1;
        }
        applySlidePosition();
      });
    });
  }

  window.addEventListener('DOMContentLoaded', () => {
    bindArrows();
    setTimeout(applySlidePosition, 400);
  });

  window.addEventListener('resize', () => {
    slideIndex = 0;
    applySlidePosition();
  });

  document.addEventListener('click', (e) => {
    if (e.target.closest('.tab-btn')) {
      slideIndex = 0;
      setTimeout(applySlidePosition, 400);
    }
  });
  
})();

renderMovieDetailImmediate();
renderWatchlistImmediate();
updateAuthHeaderButton();

document.addEventListener('DOMContentLoaded', async () => {
  await loadAppConfig();

  // Загружаем детали с Кинопоиска только ПОСЛЕ получения KP_API_KEY с сервера
  if (window.location.pathname.includes('moviecard.html')) {
    try {
      const movie = JSON.parse(localStorage.getItem('metflix_selected_movie') || 'null');
      if (movie?.title) {
        await fetchKinopoiskDetailsForMovie(movie);
      }
    } catch {}
  }

  initAuthForms();
  initFeedbackForm();
  initCatalogFilters();
  initLoadMoreCatalog();
  initMovieCardClickCapture();
  syncWatchlistWithServer();
  initMovieRatingWidget();
  initStatusButtons();
  initProfilePage();
  initHomeApiSections();
  initTrendingCarousel();
});