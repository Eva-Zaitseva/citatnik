/* Динамическая версия сайта: модалка, навигация, экспорт, мелкие улучшения. */
(function () {
  'use strict';

  const qs = (sel, root = document) => root.querySelector(sel);
  const qsa = (sel, root = document) => [...root.querySelectorAll(sel)];

  function toast(message) {
    const el = qs('#toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('is-visible');
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove('is-visible'), 2800);
  }

  /* ---------- модальное окно добавления цитаты ---------- */
  const dialog = qs('#addDialog');
  if (dialog) {
    qsa('[data-add], #addBtn, #addBtn2').forEach((btn) => {
      if (btn.closest('#addDialog')) return;
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        if (document.body.dataset.auth !== '1') {
          location.href = 'login.php';
          return;
        }
        if (typeof dialog.showModal === 'function') dialog.showModal();
        else dialog.setAttribute('open', '');
        setTimeout(() => qs('textarea', dialog)?.focus(), 40);
      });
    });
    qs('#closeDialog', dialog)?.addEventListener('click', () => dialog.close());
    qs('#cancelDialog', dialog)?.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) dialog.close();
    });
  }

  /* ---------- мобильное меню ---------- */
  const navToggle = qs('#navToggle');
  const mainNav = qs('#mainNav');
  if (navToggle && mainNav) {
    navToggle.addEventListener('click', () => {
      const open = mainNav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.textContent = open ? '×' : '≡';
    });
  }

  /* ---------- кнопки браузерной панели ---------- */
  qsa('[data-go]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const go = btn.dataset.go;
      if (go === 'back') history.back();
      else if (go === 'forward') history.forward();
      else if (go === 'home') location.href = 'index.php';
      else location.reload();
    });
  });

  /* ---------- поиск и сортировка (серверный GET + автоотправка) ---------- */
  qsa('[data-search]').forEach((input) => {
    const form = input.closest('form');
    if (!form) return;
    let last = input.value;
    let timer = 0;
    input.addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (input.value === last) return;
        last = input.value;
        const page = form.querySelector('[name="page"]');
        if (page) page.value = '1';
        form.requestSubmit();
      }, 450);
    });
  });
  qsa('[data-sort]').forEach((select) => {
    select.addEventListener('change', () => {
      const form = select.closest('form');
      if (form) form.requestSubmit();
    });
  });

  /* ---------- копирование и .txt ---------- */
  async function copyQuote(q) {
    const text = `«${q.text}»\n— ${q.author}${q.source ? ', ' + q.source : ''}`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch { /* ignore */ }
      ta.remove();
    }
    toast('Цитата скопирована в буфер');
  }

  function downloadText(q) {
    const text = `«${q.text}»\n— ${q.author}${q.source ? ', ' + q.source : ''}\n\nЦитатник · ${q.date}\n`;
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `citatnik-${q.id}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1200);
    toast('Текст сохранён в .txt');
  }

  /* ---------- экспорт PNG: общий генератор poster.js ---------- */
  async function exportImage(q, avatarSrc) {
    if (!window.CitatnikPoster) return toast('Генератор картинки не загружен');
    const blob = await window.CitatnikPoster.render(q, avatarSrc);
    if (!blob) return toast('Не удалось создать картинку');
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `citatnik-${q.id || 'quote'}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    toast('Картинка сохранена');
  }

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const box = btn.closest('[data-text]');
    if (!box) return;
    const q = {
      id: box.dataset.id || 'quote',
      text: box.dataset.text || '',
      author: box.dataset.author || '',
      source: box.dataset.source || '',
      date: box.dataset.date || '',
      tags: box.dataset.tags || '',
      rating: box.dataset.rating || '',
    };
    const act = btn.dataset.act;
    if (act === 'copy') copyQuote(q);
    else if (act === 'txt') downloadText(q);
    else if (act === 'image') exportImage(q, qs('img.avatar', box)?.src || qs('img.daily__avatar', box)?.src || '');
    else if (act === 'report') toast('Жалоба отправлена модератору :-)');
  });

  /* ---------- горячие клавиши: / — поиск, esc — сброс ---------- */
  const searchInput = qs('#search') || qs('#tagSearch') || qs('input[type="search"]');
  if (searchInput) {
    document.addEventListener('keydown', (e) => {
      const el = e.target;
      const editing = el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable);
      if (e.key === '/' && !editing) {
        e.preventDefault();
        searchInput.focus();
        searchInput.select?.();
      } else if (e.key === 'Escape' && el === searchInput) {
        if (searchInput.value) {
          searchInput.value = '';
          const form = searchInput.closest('form');
          if (form) form.requestSubmit();
        } else {
          searchInput.blur();
        }
      }
    });
  }

  /* ---------- автоскрытие flash-тоста ---------- */
  const flash = qs('#toast.is-visible');
  if (flash) {
    setTimeout(() => flash.classList.remove('is-visible'), 2800);
  }
})();
