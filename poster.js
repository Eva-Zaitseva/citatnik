/* poster.js — общий генератор детализированной PNG-карточки цитаты (Win98) */
(function () {
  'use strict';

  function hashSeed(value) {
    const str = String(value);
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function seededRandom(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function wrapLines(ctx, text, maxWidth) {
    const paragraphs = String(text).split(/\n+/);
    const lines = [];
    paragraphs.forEach((paragraph) => {
      const words = paragraph.trim().split(/\s+/).filter(Boolean);
      let line = '';
      words.forEach((word) => {
        const test = line ? line + ' ' + word : word;
        if (ctx.measureText(test).width > maxWidth && line) {
          lines.push(line);
          line = word;
        } else {
          line = test;
        }
      });
      if (line) lines.push(line);
    });
    return lines;
  }

  function bevelBox(ctx, x, y, w, h, face, hi = '#ffffff', lo = '#404040', t = 3) {
    ctx.fillStyle = face;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = hi;
    ctx.fillRect(x, y, w, t);
    ctx.fillRect(x, y, t, h);
    ctx.fillStyle = lo;
    ctx.fillRect(x, y + h - t, w, t);
    ctx.fillRect(x + w - t, y, t, h);
  }

  function insetBox(ctx, x, y, w, h, face, dark = '#808080', light = '#ffffff') {
    ctx.fillStyle = face;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = dark;
    ctx.fillRect(x, y, w, 2);
    ctx.fillRect(x, y, 2, h);
    ctx.fillStyle = light;
    ctx.fillRect(x, y + h - 2, w, 2);
    ctx.fillRect(x + w - 2, y, 2, h);
  }

  function fitFont(ctx, text, maxWidth, startPx, minPx, fontOf) {
    let px = startPx;
    while (px > minPx) {
      ctx.font = fontOf(px);
      if (ctx.measureText(text).width <= maxWidth) break;
      px -= 1;
    }
    return px;
  }

  function drawTagChips(ctx, raw, x, y, maxWidth, maxY) {
    const tags = String(raw || '').split(',').map((t) => t.trim()).filter(Boolean).slice(0, 6);
    if (!tags.length) return y;
    const chipH = 32;
    const gap = 8;
    const pad = 10;
    let cx = x;
    let cy = y;
    ctx.font = '700 15px "Courier New", monospace';
    ctx.textAlign = 'left';
    tags.forEach((tag) => {
      const label = '#' + tag;
      const w = Math.ceil(ctx.measureText(label).width) + pad * 2;
      if (cx + w > x + maxWidth && cx > x) {
        cx = x;
        cy += chipH + 7;
      }
      if (cy + chipH > maxY) return;
      ctx.fillStyle = '#e5eee0';
      ctx.fillRect(cx, cy, w, chipH);
      ctx.fillStyle = '#7d9979';
      ctx.fillRect(cx, cy, w, 1);
      ctx.fillRect(cx, cy, 1, chipH);
      ctx.fillRect(cx, cy + chipH - 1, w, 1);
      ctx.fillRect(cx + w - 1, cy, 1, chipH);
      ctx.fillStyle = '#173b24';
      ctx.fillText(label, cx + pad, cy + 22);
      cx += w + gap;
    });
    return cy + chipH;
  }

  async function exportImage(q, avatarSrc) {
    try { await document.fonts.ready; } catch { /* ignore */ }
    const S = 1080;
    const canvas = document.createElement('canvas');
    canvas.width = S;
    canvas.height = S;
    const ctx = canvas.getContext('2d');
    const rnd = seededRandom(hashSeed(`${q.id}|${q.text}`));

    /* фон рабочего стола: тёмный лес, мягкое свечение и пиксельные звёзды */
    const bg = ctx.createLinearGradient(0, 0, S, S);
    bg.addColorStop(0, '#07150d');
    bg.addColorStop(0.52, '#123421');
    bg.addColorStop(1, '#08130d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, S, S);

    const glow = ctx.createRadialGradient(240, 120, 20, 240, 120, 820);
    glow.addColorStop(0, 'rgba(143,191,85,.34)');
    glow.addColorStop(0.5, 'rgba(47,107,58,.13)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, S, S);

    for (let i = 0; i < 190; i++) {
      const x = Math.floor(rnd() * S / 4) * 4;
      const y = Math.floor(rnd() * S / 4) * 4;
      const tone = rnd();
      ctx.fillStyle = tone < 0.62 ? 'rgba(127,178,74,.20)' : tone < 0.88 ? 'rgba(191,226,138,.36)' : 'rgba(255,255,255,.34)';
      const size = rnd() < 0.88 ? 4 : 8;
      ctx.fillRect(x, y, size, size);
    }

    const vig = ctx.createRadialGradient(S / 2, S / 2, 300, S / 2, S / 2, 760);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,.32)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, S, S);

    /* окно Win98 */
    const WX = 38, WY = 38, WW = 1004, WH = 1004;
    ctx.fillStyle = 'rgba(0,0,0,.44)';
    ctx.fillRect(WX + 18, WY + 18, WW, WH);
    bevelBox(ctx, WX, WY, WW, WH, '#c0c0c0');

    /* строка заголовка */
    const tX = 45, tY = 45, tW = 990, tH = 50;
    const titleGrad = ctx.createLinearGradient(tX, 0, tX + tW, 0);
    titleGrad.addColorStop(0, '#000080');
    titleGrad.addColorStop(0.55, '#0b57a4');
    titleGrad.addColorStop(1, '#1084d0');
    ctx.fillStyle = titleGrad;
    ctx.fillRect(tX, tY, tW, tH);
    ctx.fillStyle = 'rgba(255,255,255,.055)';
    for (let sy = tY + 2; sy < tY + tH; sy += 4) ctx.fillRect(tX, sy, tW, 1);

    bevelBox(ctx, 54, 53, 34, 34, '#7fb24a');
    ctx.save();
    ctx.fillStyle = '#061006';
    ctx.font = '700 27px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('“', 71, 68);
    ctx.restore();

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 21px Tahoma, sans-serif';
    ctx.fillText('CITATNIK.EXE — архив мыслей', 100, 70);
    ctx.fillStyle = 'rgba(255,255,255,.78)';
    ctx.font = '12px "Courier New", monospace';
    ctx.fillText('C:\\CITATNIK\\QUOTE.DAT · тема 32', 100, 87);

    [938, 968, 998].forEach((bx) => bevelBox(ctx, bx, 58, 26, 22, '#c0c0c0'));
    ctx.fillStyle = '#111';
    ctx.fillRect(944, 73, 10, 2);
    ctx.fillStyle = '#404040';
    ctx.fillRect(974, 64, 14, 1);
    ctx.fillRect(974, 74, 14, 1);
    ctx.fillRect(974, 64, 1, 11);
    ctx.fillRect(987, 64, 1, 11);
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(1005, 64);
    ctx.lineTo(1017, 76);
    ctx.moveTo(1017, 64);
    ctx.lineTo(1005, 76);
    ctx.stroke();

    /* строка меню */
    bevelBox(ctx, 45, 97, 990, 32, '#c8c5be');
    ctx.fillStyle = '#111';
    ctx.font = '15px Tahoma, sans-serif';
    ['Файл', 'Правка', 'Вид', 'Избранное', 'Сервис', 'Справка'].forEach((item, i) => {
      ctx.fillText(item, 64 + i * 106, 119);
    });
    ctx.fillStyle = '#555';
    ctx.font = '13px "Courier New", monospace';
    ctx.textAlign = 'right';
    ctx.fillText('дата: ' + (q.date || '—'), 1018, 118);
    ctx.textAlign = 'left';

    /* бумажная область */
    const PX = 58, PY = 135, PW = 964, PH = 824;
    insetBox(ctx, PX, PY, PW, PH, '#fffdf2');
    const left = PX + 46;
    const right = PX + PW - 46;
    const maxW = right - left;

    ctx.save();
    ctx.beginPath();
    ctx.rect(PX + 3, PY + 3, PW - 6, PH - 6);
    ctx.clip();
    ctx.fillStyle = 'rgba(47,107,58,.048)';
    for (let ly = PY + 76; ly < PY + PH - 30; ly += 28) ctx.fillRect(PX + 4, ly, PW - 8, 1);
    for (let lx = PX + 34; lx < PX + PW - 10; lx += 28) ctx.fillRect(lx, PY + 48, 1, PH - 76);
    ctx.restore();

    /* верхняя плашка файла */
    ctx.fillStyle = '#edf4e7';
    ctx.fillRect(PX + 4, PY + 4, PW - 8, 42);
    ctx.fillStyle = '#c5d3bd';
    ctx.fillRect(PX + 4, PY + 45, PW - 8, 1);
    ctx.fillStyle = '#2f6b3a';
    ctx.fillRect(PX + 20, PY + 20, 9, 9);
    ctx.fillStyle = '#b8860b';
    ctx.fillRect(PX + 31, PY + 30, 4, 4);
    ctx.fillStyle = '#000080';
    ctx.font = '700 16px "Courier New", monospace';
    ctx.fillText('C:\\CITATNIK\\QUOTE.DAT', PX + 46, PY + 32);
    ctx.fillStyle = '#4d6652';
    ctx.font = '13px Tahoma, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('АРХИВ МЫСЛЕЙ · ТЕМА 32', right, PY + 31);
    ctx.textAlign = 'left';

    /* декоративная кавычка на фоне */
    ctx.save();
    ctx.globalAlpha = 0.10;
    ctx.fillStyle = '#2f6b3a';
    ctx.font = '700 260px Georgia, serif';
    ctx.fillText('“', right - 215, PY + 285);
    ctx.restore();

    /* цитата: подбираем кегль под длину текста */
    const quoteTop = PY + 96;
    const quoteAvail = 400;
    let fontSize = 62;
    let lines = [];
    let lh = 0;
    while (fontSize >= 24) {
      ctx.font = `400 ${fontSize}px Georgia, "Times New Roman", serif`;
      lines = wrapLines(ctx, '«' + (q.text || '') + '»', maxW - 30);
      lh = fontSize * 1.32;
      if (lines.length * lh <= quoteAvail) break;
      fontSize -= 2;
    }
    const totalH = lines.length * lh;
    const startTop = quoteTop + Math.max(0, (quoteAvail - totalH) / 2);
    const firstBaseline = startTop + fontSize * 0.86;
    const quoteFont = `400 ${fontSize}px Georgia, "Times New Roman", serif`;
    ctx.fillStyle = '#2f6b3a';
    ctx.fillRect(left - 20, startTop + 4, 5, Math.max(26, totalH - 10));
    ctx.fillStyle = '#b8860b';
    ctx.fillRect(left - 20, startTop + 4, 5, 5);
    ctx.fillStyle = '#18221a';
    ctx.font = quoteFont;
    ctx.fillText('', left, firstBaseline);
    lines.forEach((line, i) => ctx.fillText(line, left, firstBaseline + i * lh));

    /* разделитель и автор */
    const blockTop = PY + 562;
    const dividerY = blockTop - 22;
    ctx.fillStyle = '#2f6b3a';
    ctx.fillRect(left, dividerY, maxW, 3);
    ctx.fillStyle = '#b8860b';
    ctx.fillRect(left, dividerY - 4, 12, 11);
    ctx.fillStyle = '#e1ebdb';
    ctx.fillRect(left + 12, dividerY, maxW - 12, 1);

    const authorY = blockTop;
    const AV = 92;
    ctx.fillStyle = '#f3f0e3';
    ctx.fillRect(left - 4, authorY - 4, AV + 8, AV + 8);
    ctx.fillStyle = '#808080';
    ctx.fillRect(left - 3, authorY - 3, AV + 6, 2);
    ctx.fillRect(left - 3, authorY - 3, 2, AV + 6);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(left - 3, authorY + AV + 1, AV + 6, 2);
    ctx.fillRect(left + AV + 1, authorY - 3, 2, AV + 6);

    let avatarDrawn = false;
    if (avatarSrc) {
      try {
        const img = new Image();
        img.src = avatarSrc;
        await img.decode();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(img, left, authorY, AV, AV);
        avatarDrawn = true;
      } catch { /* ignore */ }
    }
    if (!avatarDrawn) {
      ctx.fillStyle = '#dce7d3';
      ctx.fillRect(left, authorY, AV, AV);
      ctx.fillStyle = '#2f6b3a';
      ctx.font = '700 62px Handjet, Georgia, serif';
      ctx.textAlign = 'center';
      const initial = String(q.author || '?').trim().charAt(0).toUpperCase() || '?';
      ctx.fillText(initial, left + AV / 2, authorY + 69);
      ctx.textAlign = 'left';
    }

    const authorX = left + AV + 30;
    const textW = right - authorX;
    const authorLabel = '— ' + (q.author || 'Неизвестный автор');
    const authorPx = fitFont(ctx, authorLabel, textW, 32, 16, (px) => `700 ${px}px Tahoma, sans-serif`);
    ctx.fillStyle = '#000080';
    ctx.font = `700 ${authorPx}px Tahoma, sans-serif`;
    ctx.fillText(authorLabel, authorX, authorY + 34);

    if (q.source) {
      const sourceLabel = q.source;
      const sourcePx = fitFont(ctx, sourceLabel, textW, 21, 14, (px) => `italic ${px}px Georgia, serif`);
      ctx.fillStyle = '#4a4a4a';
      ctx.font = `italic ${sourcePx}px Georgia, serif`;
      ctx.fillText(sourceLabel, authorX, authorY + 62);
    }

    const rating = Number(q.rating) || 0;
    const filled = Math.max(1, Math.min(5, Math.round(rating / 45)));
    const stars = '★'.repeat(filled) + '☆'.repeat(5 - filled);
    const starsY = authorY + 92;
    ctx.fillStyle = '#b8860b';
    ctx.font = '22px Tahoma, sans-serif';
    ctx.fillText(stars, authorX, starsY);
    const starsW = ctx.measureText(stars).width;
    ctx.fillStyle = '#606060';
    ctx.font = '14px "Courier New", monospace';
    ctx.fillText('рейтинг ' + rating, authorX + starsW + 12, starsY - 2);

    /* теги-чипы */
    drawTagChips(ctx, q.tags, left, authorY + 124, maxW, PY + PH - 64);

    /* нижняя строка карточки */
    const footerLineY = PY + PH - 52;
    const footerY = PY + PH - 22;
    ctx.fillStyle = 'rgba(47,107,58,.42)';
    ctx.fillRect(left, footerLineY, maxW, 1);
    ctx.fillStyle = '#5d6b5e';
    ctx.font = '14px "Courier New", monospace';
    ctx.fillText('Ц И Т А Т Н И К  ·  архив мыслей  ·  2003—2026', left, footerY);
    const num = String(q.id || '0').replace(/\D/g, '').padStart(4, '0').slice(-4);
    ctx.textAlign = 'right';
    ctx.fillText(`№ ${num}  ·  PNG 1080×1080`, right, footerY);
    ctx.textAlign = 'left';

    /* строка состояния окна */
    const sbX = PX, sbY = 965, sbW = PW, sbH = 64;
    bevelBox(ctx, sbX, sbY, sbW, sbH, '#c0c0c0');
    const panelY = sbY + 7;
    const panelH = sbH - 14;
    const widths = [126, 388, 184, 246];
    const labels = ['Готово', 'CITATNIK 2.0 · PHP + PostgreSQL', q.date || '—', 'PNG · 1080 × 1080'];
    let panelX = sbX + 6;
    labels.forEach((label, i) => {
      insetBox(ctx, panelX, panelY, widths[i], panelH, '#c0c0c0');
      ctx.fillStyle = '#111';
      ctx.font = i === 0 || i === 3 ? '15px Tahoma, sans-serif' : '14px "Courier New", monospace';
      ctx.fillText(label, panelX + 12, panelY + 29);
      panelX += widths[i] + 4;
    });

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    return blob || null;
  }

  window.CitatnikPoster = {
    render(q, avatarSrc = '') {
      return exportImage(q, avatarSrc);
    },
  };
})();
