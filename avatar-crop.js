import { сохранитьФото } from './avatar-storage.js?v=23.91.24-species.1';
import { полнаяКартинка, однаКартинка } from './avatars.js?v=23.91.24-species.1';
import { т } from './i18n.js?v=23.91.24-species.1';

// До подтверждения исходник живёт только в диалоге. Новые портреты сохраняем квадратом 256 px.
// карточка: { url, игрок } — картинка этого человека в самой Таверне. Взяли её и не
// двигали — запоминаем адрес, а не копию: сменят картинку в Таверне, сменится и здесь.
export function выбратьАватарку(имя = '', исходник = '', portrait = null, карточка = null) {
  return new Promise(resolve => {
    const d = document.createElement('dialog');
    d.className = 'hud-avatar-crop';
    d.innerHTML = `<strong></strong><button type="button" class="hud-ava-card" hidden><img alt=""><b></b></button>
      <div><button type="button"></button><input type="file" accept="image/*" hidden><button type="button"></button></div>
      <div><input type="url" placeholder="https://…" inputmode="url"><button type="button"></button></div>
      <small role="status"></small><section hidden><canvas width="512" height="512" tabindex="0"></canvas>
      <label><span></span><input type="range" min="1" max="5" step=".01" value="1"></label></section>
      <div><button type="button"></button><button type="button" disabled></button></div>`;
    const q = s => d.querySelector(s);
    const [card, file, paste, load, cancel, save] = d.querySelectorAll('button');
    const input = q('[type=file]'), url = q('[type=url]'), zoom = q('[type=range]'), canvas = q('canvas'), status = q('small');
    q('strong').textContent = т('Аватарка HUD') + (имя ? ' · ' + имя : '');
    d.setAttribute('aria-label', q('strong').textContent);
    const names = document.createElement('input');
    if (portrait) {
      const label = document.createElement('label');
      label.className = 'hud-portrait-names';
      label.textContent = т('Имена и прозвища через запятую');
      names.type = 'text';
      names.value = portrait.names;
      names.placeholder = т('Мирон, Мир, Котик');
      label.append(names);
      q('strong').after(label);
      const help = document.createElement('small');
      help.textContent = т('Добавьте имя из переписки. Имя из карточки сохранится автоматически.');
      label.after(help);
    }
    if (имя) {
      const note = document.createElement('small');
      note.textContent = т('Портрет персонажа привязан к боту, портрет игрока — к его текущей персоне у этого бота.');
      q('strong').after(note);
    }
    if (карточка?.url) {
      card.hidden = false;
      card.querySelector('b').textContent = карточка.игрок ? т('Взять из персоны') : т('Взять из карточки');
      const мини = card.querySelector('img');
      мини.onerror = () => { card.hidden = true; }; // картинку в Таверне удалили
      мини.src = карточка.url;
      card.onclick = () => open(карточка.url, 'карточка');
    }
    file.textContent = т('Из файла'); paste.textContent = т('Из буфера');
    load.textContent = т('По ссылке'); url.setAttribute('aria-label', т('Ссылка на картинку'));
    q('span').textContent = т('Масштаб'); cancel.textContent = т('Отмена'); save.textContent = т('Сохранить');
    const hint = т('Перетащите картинку или используйте стрелки.');
    canvas.setAttribute('aria-label', hint);
    let image, x, y, side, drag, serial = 0, result = null, request;
    const limitBytes = 8 * 1024 * 1024;
    async function download(url, signal, limitBytes) {
      const response = await fetch(url, { credentials: 'same-origin', referrerPolicy: 'no-referrer', signal });
      const type = response.headers.get('content-type') || '';
      if (!response.ok || !type.startsWith('image/') || Number(response.headers.get('content-length')) > limitBytes) {
        await response.body?.cancel();
        throw Error();
      }
      // У ответа без Content-Length тоже ограничиваем объём до декодирования.
      const reader = response.body.getReader(), parts = [];
      let size = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) return new Blob(parts, { type });
        size += value.byteLength;
        if (size > limitBytes) { await reader.cancel(); throw Error(); }
        parts.push(value);
      }
    }
    function draw(out = canvas) {
      side = Math.min(image.width, image.height) / Number(zoom.value);
      const limit = (v, size) => Math.max(side / 2, Math.min(size - side / 2, v));
      x = limit(x, image.width); y = limit(y, image.height);
      const ctx = out.getContext('2d');
      ctx.clearRect(0, 0, out.width, out.height);
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(image, x - side / 2, y - side / 2, side, side, 0, 0, out.width, out.height);
    }
    let original, изТаверны = false, зумТаверны = 1;
    // Миниатюра Таверны — середина картинки (обычно 2:3), а кружок берёт из неё
    // квадрат. Открываем оригинал в том же кадре: в окне видно то, что встанет в
    // HUD. Пропорции берём у самой миниатюры: размер меняют, а то и выключают.
    async function кадрТаверны(w, h) {
      const мини = card.querySelector('img');
      try { await мини.decode(); } catch { return 1; }
      const доля = мини.naturalWidth / мини.naturalHeight;
      return доля > 0 ? Math.min(w, h) / Math.min(w, h, h * доля, w / доля) : 1;
    }
    const подсказка = () => (изТаверны ? т('Картинка из Таверны. Если не двигать, HUD будет сам следить за её заменой.') + ' ' : '') + hint;
    // Чужой сайт без разрешения CORS не отдаёт картинку браузеру, а буфер обмена
    // по HTTP (телефон в домашней сети) закрыт. Обычный совет про 8 МБ тут не поможет.
    const СОВЕТ = {
      ссылка: () => т('Сайт не даёт браузеру скачать эту картинку. Сохраните её на устройство и нажмите «Из файла» или скопируйте картинку и вставьте в это окно.'),
      буфер: () => т('Не удалось взять картинку из буфера. Вставьте её в это окно: Ctrl+V, а на телефоне — долгое нажатие на поле ссылки и «Вставить».'),
    };
    async function open(source, откуда) {
      const token = ++serial;
      request?.abort();
      const controller = request = new AbortController();
      save.disabled = true; q('section').hidden = true;
      status.textContent = т('Обрабатываю…');
      try {
        let blob = await source;
        if (token !== serial) return;
        if (typeof blob === 'string') {
          const u = new URL(blob, location.href);
          if (!['https:', 'http:'].includes(u.protocol) && !blob.startsWith('data:image/')) throw Error();
          const timer = setTimeout(() => controller.abort(), 20000);
          // Картинка своей Таверны: берём оригинал любого веса, не открылся — миниатюру.
          try {
            blob = откуда === 'карточка'
              ? await download(new URL(полнаяКартинка(blob), location.href), controller.signal, Infinity).catch(() => download(u, controller.signal, Infinity))
              : await download(u, controller.signal, limitBytes);
          } finally { clearTimeout(timer); }
        }
        if (!blob?.type.startsWith('image/') || (откуда !== 'карточка' && blob.size > limitBytes)) throw Error();
        const decoded = await createImageBitmap(blob);
        const кадр = откуда === 'карточка' ? await кадрТаверны(decoded.width, decoded.height) : 1;
        if (token !== serial) { decoded.close(); return; }
        image?.close(); image = decoded;
        original = source === portrait?.img;
        изТаверны = откуда === 'карточка';
        zoom.value = кадр;
        зумТаверны = Number(zoom.value); x = image.width / 2; y = image.height / 2;
        draw(); status.textContent = подсказка(); q('section').hidden = false; save.disabled = false;
      } catch {
        if (token !== serial) return;
        save.disabled = !image; q('section').hidden = !image;
        status.textContent = СОВЕТ[откуда]?.() || т('Не удалось открыть изображение. Выберите файл до 8 МБ или вставьте картинку в окно.');
      }
    }
    file.onclick = () => { input.value = ''; input.click(); };
    input.onchange = () => { if (input.files[0]) open(input.files[0]); };
    paste.onclick = () => {
      // По HTTP navigator.clipboard нет совсем: сразу подсказываем, как вставить.
      if (!navigator.clipboard?.read) { status.textContent = СОВЕТ.буфер(); return; }
      open((async () => {
        for (const item of await navigator.clipboard.read()) {
          const type = item.types.find(t => t.startsWith('image/'));
          if (type) return item.getType(type);
        }
      })(), 'буфер');
    };
    d.onpaste = e => {
      const f = Array.from(e.clipboardData.files).find(f => f.type.startsWith('image/'));
      if (f) { e.preventDefault(); e.stopPropagation(); open(f); }
    };
    load.onclick = () => open(url.value.trim(), 'ссылка');
    url.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); load.click(); } };
    zoom.oninput = () => draw();
    canvas.onpointerdown = e => { canvas.setPointerCapture(e.pointerId); drag = [e.clientX, e.clientY]; };
    canvas.onlostpointercapture = () => { drag = null; };
    canvas.onpointermove = e => {
      if (!drag) return;
      const k = side / canvas.getBoundingClientRect().width;
      x -= (e.clientX - drag[0]) * k; y -= (e.clientY - drag[1]) * k;
      drag = [e.clientX, e.clientY]; draw();
    };
    canvas.onkeydown = e => {
      const dir = { ArrowLeft: [-1,0], ArrowRight: [1,0], ArrowUp: [0,-1], ArrowDown: [0,1] }[e.key];
      if (dir) { e.preventDefault(); x += dir[0]*side/40; y += dir[1]*side/40; draw(); }
    };
    cancel.onclick = () => d.close();
    save.onclick = async () => {
      const token = ++serial;
      let src = portrait?.img;
      const неДвигали = Number(zoom.value) === зумТаверны && Math.abs(x - image.width / 2) < 1 && Math.abs(y - image.height / 2) < 1;
      if (изТаверны && неДвигали) src = карточка.url;
      else if (!original || Number(zoom.value) !== 1 || image.width !== image.height) {
        const out = document.createElement('canvas');
        out.width = out.height = 256; draw(out);
        src = out.toDataURL('image/webp', .82);
        if (!src.startsWith('data:image/webp')) src = out.toDataURL('image/jpeg', .82);
      }
      // Не закрываем диалог до проверки файла. Отмена во время загрузки
      // не должна менять портрет или восстанавливать удалённую запись.
      for (const el of [card, file, input, paste, url, load, zoom, names, save]) el.disabled = true;
      d.onpaste = null;
      canvas.onpointerdown = canvas.onpointermove = canvas.onkeydown = null;
      status.textContent = т('Сохраняю аватарку…');
      const img = await сохранитьФото(src);
      if (!d.open || token !== serial) return;
      result = portrait ? { img, names: names.value } : img;
      d.close();
    };
    d.onclose = () => { ++serial; request?.abort(); image?.close(); d.remove(); resolve(result); };
    document.body.append(d); d.showModal();
    // Уже стоит картинка Таверны — открываем её оригинал, а не миниатюру.
    if (карточка?.url && исходник && однаКартинка(исходник, карточка.url)) open(карточка.url, 'карточка');
    else if (исходник) open(исходник);
  });
}
