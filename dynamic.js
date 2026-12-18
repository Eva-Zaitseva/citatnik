/* Динамическая версия сайта (ЛР5): модалка, навигация, экспорт, мелкие улучшения. */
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

  /* ---------- модальное окно ---------- */
  const dialog = qs('#addDialog');
  if (dialog) {
    qsa('[data-add], #addBtn, #addBtn2').forEach((btn) => {
      if (btn.closest('#addDialog')) return;
      btn.addEventListener('click', (e) => {
        e.preventDefault();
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

  /* ---------- экспорт и копирование цитаты ---------- */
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

  function wrapLines(ctx, text, maxWidth) {
    const words = String(text).split(/\s+/);
    const lines = [];
    let line = '';
    words.forEach((word) => {
      const test = line ? line + ' ' + word : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = word;
      } else line = test;
    });
    if (line) lines.push(line);
    return lines;
  }

  async function exportImage(q, avatarSrc) {
    try { await document.fonts.ready; } catch { /* ignore */ }
    const S = 1080;
    const canvas = document.createElement('canvas');
    canvas.width = S;
    canvas.height = S;
    const ctx = canvas.getContext('2d');

    for (let y = 0; y < S; y += 8) {
      for (let x = 0; x < S; x += 8) {
        ctx.fillStyle = ((x + y) / 8) % 2 ? '#c4ccbc' : '#b9c1b1';
        ctx.fillRect(x, y, 8, 8);
      }
    }
    ctx.fillStyle = 'rgba(0,0,0,.35)';
    ctx.fillRect(78, 70, 960, 980);
    ctx.fillStyle = '#c0c0c0';
    ctx.fillRect(60, 50, 960, 980);
    ctx.fillStyle = '#fff';
    ctx.fillRect(60, 50, 960, 4);
    ctx.fillRect(60, 50, 4, 980);
    ctx.fillStyle = '#404040';
    ctx.fillRect(60, 1026, 960, 4);
    ctx.fillRect(1016, 50, 4, 980);

    const grad = ctx.createLinearGradient(64, 54, 1016, 54);
    grad.addColorStop(0, '#000080');
    grad.addColorStop(1, '#1084d0');
    ctx.fillStyle = grad;
    ctx.fillRect(64, 54, 952, 40);
    ctx.fillStyle = '#7fb24a';
    ctx.fillRect(72, 62, 22, 22);
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 1;
    ctx.strokeRect(72.5, 62.5, 21, 21);
    ctx.fillStyle = '#000';
    ctx.font = '700 16px Tahoma, sans-serif';
    ctx.fillText('“', 79, 80);

    ctx.fillStyle = '#fff';
    ctx.font = '700 20px Tahoma, sans-serif';
    ctx.fillText('CITATNIK.EXE — ЦИТАТА ДНЯ', 106, 81);

    [990, 962, 934].forEach((bx) => {
      ctx.fillStyle = '#c0c0c0';
      ctx.fillRect(bx, 62, 22, 24);
      ctx.fillStyle = '#fff';
      ctx.fillRect(bx, 62, 22, 2);
      ctx.fillRect(bx, 62, 2, 24);
      ctx.fillStyle = '#404040';
      ctx.fillRect(bx, 84, 22, 2);
      ctx.fillRect(bx + 20, 62, 2, 24);
    });

    ctx.fillStyle = '#c0c0c0';
    ctx.fillRect(64, 96, 952, 26);
    ctx.fillStyle = '#808080';
    ctx.fillRect(64, 121, 952, 1);
    ctx.fillStyle = '#000';
    ctx.font = '14px Tahoma, sans-serif';
    ['Файл', 'Правка', 'Вид', 'Избранное', 'Сервис', 'Справка'].forEach((item, i) => {
      ctx.fillText(item, 78 + i * 118, 115);
    });

    ctx.fillStyle = '#fffff0';
    ctx.fillRect(68, 126, 944, 820);
    ctx.fillStyle = '#808080';
    ctx.fillRect(68, 126, 944, 2);
    ctx.fillRect(68, 126, 2, 820);
    ctx.fillStyle = '#fff';
    ctx.fillRect(68, 944, 944, 2);
    ctx.fillRect(1010, 126, 2, 820);

    ctx.fillStyle = '#e8e8e8';
    ctx.fillRect(70, 128, 940, 34);
    ctx.fillStyle = '#000080';
    ctx.font = '700 14px "Courier New", monospace';
    ctx.fillText('C:\\CITATNIK\\QUOTE.DAT', 84, 150);
    ctx.fillStyle = '#404040';
    ctx.font = '13px Tahoma, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(q.date || '', 980, 150);
    ctx.textAlign = 'left';

    ctx.fillStyle = 'rgba(0,128,0,.10)';
    ctx.font = '700 220px Georgia, serif';
    ctx.fillText('“', 850, 390);

    const maxWidth = 800;
    let fontSize = 56;
    let lines = [];
    const ratio = 1.34;
    while (fontSize >= 24) {
      ctx.font = `400 ${fontSize}px Georgia, "Times New Roman", serif`;
      lines = wrapLines(ctx, '«' + q.text + '»', maxWidth);
      if (lines.length * fontSize * ratio <= 390) break;
      fontSize -= 2;
    }
    const lh = fontSize * ratio;
    const startY = Math.max(228, 470 - (lines.length * lh) / 2);
    ctx.fillStyle = '#111';
    ctx.font = `400 ${fontSize}px Georgia, "Times New Roman", serif`;
    lines.forEach((line, i) => ctx.fillText(line, 100, startY + i * lh));

    const authorY = Math.min(startY + lines.length * lh + 56, 760);
    if (avatarSrc) {
      try {
        const img = new Image();
        img.src = avatarSrc;
        await img.decode();
        ctx.fillStyle = '#fff';
        ctx.fillRect(96, authorY - 54, 64, 64);
        ctx.strokeStyle = '#808080';
        ctx.lineWidth = 2;
        ctx.strokeRect(97, authorY - 53, 62, 62);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(img, 100, authorY - 50, 56, 56);
      } catch { /* ignore */ }
    }
    const authorX = avatarSrc ? 176 : 100;
    ctx.fillStyle = '#008000';
    ctx.fillRect(authorX, authorY - 32, 90, 3);
    ctx.fillStyle = '#000080';
    ctx.font = '700 28px Tahoma, sans-serif';
    ctx.fillText('— ' + q.author, authorX, authorY + 10);
    if (q.source) {
      ctx.fillStyle = '#404040';
      ctx.font = 'italic 19px Georgia, serif';
      ctx.fillText(q.source, authorX, authorY + 42);
    }
    ctx.fillStyle = '#b8860b';
    ctx.font = '22px Tahoma, sans-serif';
    ctx.fillText('★★★★★', authorX, authorY + 82);
    ctx.fillStyle = '#000080';
    ctx.font = '15px Tahoma, sans-serif';
    ctx.fillText((q.tags || '').split(',').filter(Boolean).map((t) => '#' + t).join('   '), 100, Math.min(authorY + 124, 862));

    ctx.fillStyle = '#606060';
    ctx.font = '13px "Courier New", monospace';
    ctx.fillText('Ц И Т А Т Н И К · архив мыслей · 2003—2026', 100, 918);
    ctx.textAlign = 'right';
    ctx.fillText('PNG 1080×1080', 980, 918);
    ctx.textAlign = 'left';

    ctx.fillStyle = '#c0c0c0';
    ctx.fillRect(64, 952, 952, 30);
    ctx.fillStyle = '#808080';
    ctx.fillRect(64, 952, 952, 2);
    ctx.fillStyle = '#000';
    ctx.font = '12px Tahoma, sans-serif';
    ctx.fillText('Готово', 80, 973);
    ctx.fillText('Цитатник 2.0', 380, 973);
    ctx.fillText(q.date || '', 680, 973);

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!blob) return toast('Не удалось создать картинку');
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `citatnik-${q.id}.png`;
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
