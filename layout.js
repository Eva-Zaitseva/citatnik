/* Цитатник — Win98-оболочка и общие блоки сайта */

(function () {
  const page = document.body.dataset.page || 'feed';
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const TITLES = {
    feed: 'Лента цитат',
    daily: 'Цитата дня',
    tags: 'Теги',
    guestbook: 'Гостевая',
    login: 'Профиль',
    about: 'О проекте',
  };
  const FILES = {
    feed: 'index',
    daily: 'daily',
    tags: 'tags',
    guestbook: 'guestbook',
    login: 'login',
    about: 'about',
  };
  const title = TITLES[page] || 'Цитатник';
  const addr = `http://citatnik.narod.ru/${FILES[page] || 'index'}.htm`;

  let user = null;
  try { user = JSON.parse(localStorage.getItem('citatnik.user') || 'null'); } catch { user = null; }
  if (!user || !user.name) user = null;

  const userName = user ? user.name : 'гость';
  const userInitial = userName.trim().charAt(0).toUpperCase() || 'Г';
  const userStatus = user ? 'авторизован' : 'не авторизован';
  const userBtn = user ? 'профиль' : 'войти';

  const nav = [
    ['feed', 'Лента', 'index.html'],
    ['daily', 'Цитата дня', 'daily.html'],
    ['tags', 'Теги', 'tags.html'],
    ['guestbook', 'Гостевая', 'guestbook.html'],
    ['about', 'О проекте', 'about.html'],
  ];

  /* ---------- окно Windows ---------- */
  const body = document.body;
  const move = [...body.children].filter((el) => !['SCRIPT', 'STYLE', 'LINK', 'NOSCRIPT'].includes(el.tagName));

  const desktop = document.createElement('div');
  desktop.className = 'wn-desktop';

  const win = document.createElement('div');
  win.className = 'wn-window';

  const titlebar = document.createElement('div');
  titlebar.className = 'wn-titlebar';
  titlebar.innerHTML = `
    <span class="wn-titlebar__icon" aria-hidden="true">“</span>
    <span class="wn-titlebar__text">CITATNIK.EXE — ${esc(title)}</span>
    <span class="wn-titlebar__btns" aria-hidden="true">
      <span class="wn-titlebar__btn">_</span>
      <span class="wn-titlebar__btn">□</span>
      <span class="wn-titlebar__btn wn-titlebar__btn--close">×</span>
    </span>`;

  const menubar = document.createElement('div');
  menubar.className = 'wn-menubar';
  menubar.setAttribute('aria-hidden', 'true');
  menubar.innerHTML = `
    <a href="index.html">Файл</a>
    <span>Правка</span>
    <span>Вид</span>
    <a href="tags.html">Избранное</a>
    <a href="guestbook.html">Сервис</a>
    <a href="about.html">Справка</a>`;

  const toolbar = document.createElement('div');
  toolbar.className = 'wn-toolbar';
  toolbar.innerHTML = `
    <div class="wn-tools">
      <button class="wn-tool" type="button" data-go="back" title="Назад" aria-label="Назад">◀</button>
      <button class="wn-tool" type="button" data-go="forward" title="Вперёд" aria-label="Вперёд">▶</button>
      <button class="wn-tool" type="button" data-go="refresh" title="Обновить" aria-label="Обновить">⟳</button>
      <button class="wn-tool" type="button" data-go="home" title="На главную" aria-label="На главную">⌂</button>
    </div>
    <div class="wn-address">
      <span>Адрес:</span>
      <input type="text" value="${esc(addr)}" readonly aria-label="Адрес сайта">
      <button type="button" data-go="refresh">Переход</button>
    </div>`;

  const client = document.createElement('div');
  client.className = 'wn-client';

  const status = document.createElement('div');
  status.className = 'wn-statusbar';
  const today = new Date().toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' });
  status.innerHTML = `
    <span>Готово</span>
    <span>${esc(title)}</span>
    <span class="wn-statusbar__grow">CITATNIK 2.0 · локальная версия</span>
    <span>${today}</span>
    <span>1024×768</span>
    <span>© 2003—2026</span>`;

  win.append(titlebar, menubar, toolbar, client, status);
  desktop.append(win);
  move.forEach((el) => client.appendChild(el));
  body.prepend(desktop);

  toolbar.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-go]');
    if (!btn) return;
    const act = btn.dataset.go;
    if (act === 'back') history.back();
    else if (act === 'forward') history.forward();
    else if (act === 'home') location.href = 'index.html';
    else if (act === 'refresh') location.reload();
  });

  /* ---------- шапка сайта ---------- */
  const header = document.getElementById('site-header');
  if (header) {
    header.innerHTML = `
      <header class="head">
        <div class="head__bar">
          <a class="brand" href="index.html" aria-label="Цитатник — на главную">
            <span class="brand__mark" aria-hidden="true">“</span>
            <span class="brand__name">
              Цитатник
              <small>C:\\CITATNIK\\ · архив мыслей · est. 2003</small>
            </span>
          </a>

          <nav class="nav" id="mainNav" data-nav aria-label="Разделы">
            ${nav.map(([id, label, href]) => `<a class="nav__link${page === id ? ' is-active' : ''}" href="${href}">${label}</a>`).join('')}
          </nav>

          <div class="head__right">
            <span class="online"><i class="led" aria-hidden="true"></i>7 ONLINE</span>
            <a class="head__user" href="login.html" title="Профиль">
              <span class="head__user-ico" aria-hidden="true">◈</span>
              <span data-user-name>${esc(userName)}</span>
            </a>
            <button class="btn btn--cta" id="addBtn" type="button">+ цитата</button>
            <button class="nav-toggle" id="navToggle" type="button" aria-expanded="false" aria-controls="mainNav" aria-label="Открыть меню">≡</button>
          </div>
        </div>

        <div class="ticker">
          <span class="ticker__label">C:\\CITATNIK&gt;</span>
          <span class="ticker__text">
            база: <b id="tickerQuotes">15</b> цитат
            <span class="sep">·</span> обновлено <b id="tickerDate">—</b>
            <span class="sep">·</span> <span class="ok">всё работает</span>
          </span>
          <span class="ticker__right">v2.1 / local</span>
        </div>
      </header>`;
  }

  /* ---------- подвал ---------- */
  const footer = document.getElementById('site-footer');
  if (footer) {
    footer.innerHTML = `
      <footer class="foot">
        <p>© 2003–<span id="year">2026</span> «Цитатник» · <a href="guestbook.html">гостевая</a> · <a href="about.html">о проекте</a></p>
        <p class="foot__right">Powered by Citatnik 2.0 · best viewed in 1024×768</p>
      </footer>`;
  }

  /* ---------- левая колонка ---------- */
  const rail = document.getElementById('site-rail');
  if (rail) {
    rail.innerHTML = `
      <section class="panel">
        <div class="panel__head"><span>Профиль</span><span class="panel__meta">C:\\USER</span></div>
        <div class="profile">
          <span class="profile__avatar" data-user-initial data-user-avatar aria-hidden="true">${esc(userInitial)}</span>
          <p class="profile__name" data-user-name>${esc(userName)}</p>
          <p class="profile__status" data-user-status>${userStatus}</p>
          <a class="btn profile__btn" id="loginBtn" href="login.html">${userBtn}</a>
        </div>
      </section>

      <section class="panel">
        <div class="panel__head"><span>Статистика</span><span class="panel__meta">STAT</span></div>
        <div class="panel__body">
          <dl class="stats">
            <div><dt>Цитат</dt><dd id="statQuotes">0</dd></div>
            <div><dt>Авторов</dt><dd id="statAuthors">0</dd></div>
            <div><dt>Лайков</dt><dd id="statLikes">0</dd></div>
          </dl>
        </div>
      </section>

      <section class="panel" id="tags">
        <div class="panel__head"><span>Теги</span><span class="panel__meta">TAGS</span></div>
        <div class="panel__body">
          <div class="tag-cloud" id="tagCloud"></div>
        </div>
      </section>

      <section class="panel">
        <div class="panel__head"><span>Навигация</span><span class="panel__meta">MENU</span></div>
        <nav class="side-nav" aria-label="Навигация по сайту">
          <a class="side-nav__item" href="daily.html">Цитата дня <span>01</span></a>
          <a class="side-nav__item" href="index.html">Лента цитат <span>02</span></a>
          <a class="side-nav__item" href="tags.html">Теги <span>03</span></a>
          <a class="side-nav__item" href="guestbook.html">Гостевая <span>04</span></a>
          <a class="side-nav__item" href="about.html">О проекте <span>05</span></a>
        </nav>
      </section>

      `;
  }

  /* ---------- модалка ---------- */
  if (!document.getElementById('addDialog')) {
    const modal = document.createElement('dialog');
    modal.className = 'modal';
    modal.id = 'addDialog';
    modal.setAttribute('aria-labelledby', 'addTitle');
    modal.innerHTML = `
      <form class="modal__form" id="addForm" method="dialog">
        <div class="modal__head">
          <h2 id="addTitle">Новая цитата — CITATNIK.EXE</h2>
          <button class="modal__close" type="button" id="closeDialog" aria-label="Закрыть">×</button>
        </div>

        <div class="modal__body">
          <label class="field">
            <span>Текст цитаты<em>*</em></span>
            <textarea name="text" rows="4" required maxlength="500" placeholder="Мы то, что мы делаем постоянно…"></textarea>
          </label>

          <div class="field-row">
            <label class="field">
              <span>Автор<em>*</em></span>
              <input name="author" type="text" required maxlength="80" placeholder="Аристотель">
            </label>
            <label class="field">
              <span>Источник</span>
              <input name="source" type="text" maxlength="120" placeholder="«Никомахова этика»">
            </label>
          </div>

          <label class="field">
            <span>Теги <small>(через запятую)</small></span>
            <input name="tags" type="text" maxlength="120" placeholder="мотивация, мудрость">
          </label>
        </div>

        <div class="modal__actions">
          <button class="btn" type="button" id="cancelDialog">отмена</button>
          <button class="btn btn--cta" type="submit">опубликовать</button>
        </div>
      </form>`;
    document.body.appendChild(modal);
  }

  /* ---------- тост ---------- */
  if (!document.getElementById('toast')) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.id = 'toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);
  }

  /* ---------- мелочи ---------- */
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
  const tickerDate = document.getElementById('tickerDate');
  if (tickerDate) tickerDate.textContent = today;

  const navToggle = document.getElementById('navToggle');
  const mainNav = document.getElementById('mainNav');
  if (navToggle && mainNav) {
    navToggle.addEventListener('click', () => {
      const open = mainNav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.textContent = open ? '×' : '≡';
    });
  }

  window.CitatnikLayout = { user, userName, userInitial, userStatus, userBtn };
})();
