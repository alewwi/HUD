// hud-manager/phone-width.js
//
// Ширина карточки на телефоне (настройка phoneCardWidth). Таверна держит слева от
// текста столбец аватарки на всю высоту сообщения, а справа — поле под стрелку
// свайпа: на экране 360 карточке оставалось 237. «full» — карточка выходит за эти
// поля почти до краёв экрана, текст и аватарка стоят на своих местах; «text» — по
// ширине текста, как раньше.
//
// Сколько до края, решают тема, стиль чата и размер аватарок, поэтому отступы меряем
// у самого сообщения, а не зашиваем. Короткий ответ — карточка встаёт ниже аватарки;
// последнее сообщение — над стрелками свайпа.
// Сами отступы ставит css/wide.css по переменным сообщения.

// Граница та же, что у мобильной вёрстки Таверны (css/mobile-styles.css).
const УЗКИЙ_ЭКРАН = '(max-width: 1000px)';
export const КРАЙ = 6; // от карточки до края сообщения, px
const ПРОСВЕТ = 6;  // до аватарки сверху и до стрелок снизу, px
const ЧТО = '.hud-os-card:not(.hud-side-stub), .hud-evicted';

const СТРЕЛКИ = ':scope > .swipe_left, :scope > .swipeRightBlock > .swipe_right';

const число = (v) => parseFloat(v) || 0;
const видно = (р) => р.width > 0 && р.height > 0;

/**
 * Отступы карточки. Всё — px в одних координатах:
 *   сообщение, место, карта — прямоугольники { left, right, top, bottom } (место — где
 *   лежит текст, без его полей); аватар — низ и правый край столбца аватарки или null;
 *   стрелки — верх стрелок свайпа или null; украшение — правый край рисунка темы вдоль
 *   аватарки или null; сверху, снизу — что уже добавлено.
 */
export function отступы({ сообщение, место, карта, аватар = null, стрелки = null, украшение = null, сверху = 0, снизу = 0 }) {
  // Нитка, лента, рейка темы идут во всю высоту сообщения: карточка встаёт правее них.
  const край = Math.max(сообщение.left, украшение ?? -Infinity) + КРАЙ;
  const слева = Math.max(0, место.left - край), справа = Math.max(0, сообщение.right - место.right - КРАЙ);
  // Своё место карточки, будто мы её ещё не двигали.
  const верх = карта.top - сверху;
  const заденет = аватар && аватар.right > место.left - слева;
  const ниже = заденет ? Math.max(0, аватар.bottom + ПРОСВЕТ - верх) : 0;
  const выше = стрелки === null ? 0 : Math.max(0, снизу + ПРОСВЕТ - (стрелки - карта.bottom));
  return { слева: Math.round(слева), справа: Math.round(справа), сверху: Math.ceil(ниже), снизу: Math.ceil(выше) };
}

// Низ столбца аватарки: сама аватарка, номер, таймер, токены. Картинка темы, которая
// лежит под всем сообщением (position: absolute), — не столбец.
function столбец(mes) {
  const о = mes.querySelector(':scope > .mesAvatarWrapper');
  if (!о || /absolute|fixed/.test(getComputedStyle(о).position)) return null;
  // Сообщение выше экрана — координаты отрицательные: от нуля считать нельзя.
  let bottom = -Infinity, right = -Infinity;
  for (const э of о.children) {
    const р = э.getBoundingClientRect();
    if (!видно(р) || /absolute|fixed/.test(getComputedStyle(э).position)) continue;
    bottom = Math.max(bottom, р.bottom); right = Math.max(right, р.right);
  }
  return bottom > -Infinity ? { bottom, right } : null;
}
// Рисунок темы вдоль всего столбца («Час Петуха» — нитка с крестиками): узкий, высокий,
// лежит поверх. Короткие значки и подложка во всю ширину карточке не мешают.
function крайУкрашения(mes) {
  const о = mes.querySelector(':scope > .mesAvatarWrapper');
  if (!о) return null;
  const р = о.getBoundingClientRect();
  let край = null;
  for (const где of ['::before', '::after']) {
    const с = getComputedStyle(о, где);
    if (с.content === 'none' || с.content === 'normal' || с.position !== 'absolute' || с.display === 'none' || число(с.opacity) < .1) continue;
    const ш = число(с.width);
    if (ш < 2 || ш > 60 || число(с.height) < Math.max(80, р.height * .6)) continue;
    if (с.backgroundImage === 'none' && /, 0\)$|^transparent$/.test(с.backgroundColor) && !число(с.borderLeftWidth) && !число(с.borderRightWidth)) continue;
    const право = р.left + о.clientLeft + число(с.left) + ш;
    край = край === null ? право : Math.max(край, право);
  }
  return край;
}
// У прежних сообщений стрелки остаются в разметке невидимыми — места им не нужно, если
// не включены «свайпы у всех сообщений». У последнего они прячутся и возвращаются
// (левая — у первого варианта): место есть всегда.
const свайпыУВсех = () => document.body.classList.contains('swipeAllMessages');
function верхСтрелок(mes) {
  let верх = null;
  if (!mes.classList.contains('last_mes') && !свайпыУВсех()) return верх;
  for (const э of mes.querySelectorAll(СТРЕЛКИ)) {
    const р = э.getBoundingClientRect();
    if (видно(р)) верх = верх === null ? р.top : Math.min(верх, р.top);
  }
  return верх;
}

const стоит = new WeakMap(); // сообщение → отступы, которые на нём сейчас
function померить(mes) {
  const карта = mes.querySelector(ЧТО), место = карта && карта.parentElement;
  if (!место) return null;
  const м = место.getBoundingClientRect(), с = getComputedStyle(место);
  if (!м.width) return null;
  const было = стоит.get(mes) || { сверху: 0, снизу: 0 };
  return отступы({
    сообщение: mes.getBoundingClientRect(), карта: карта.getBoundingClientRect(),
    место: { left: м.left + число(с.borderLeftWidth) + число(с.paddingLeft), right: м.right - число(с.borderRightWidth) - число(с.paddingRight) },
    аватар: столбец(mes), стрелки: верхСтрелок(mes), украшение: крайУкрашения(mes), сверху: было.сверху, снизу: было.снизу,
  });
}
const ПЕРЕМЕННЫЕ = [['слева', '--hud-mf-l', -1], ['справа', '--hud-mf-r', -1], ['сверху', '--hud-mf-t', 1], ['снизу', '--hud-mf-b', 1]];
function поставить(mes, о) {
  const было = стоит.get(mes);
  if (!mes.classList.contains('hud-mes-full')) mes.classList.add('hud-mes-full');
  for (const [поле, имя, знак] of ПЕРЕМЕННЫЕ) if (!было || было[поле] !== о[поле]) mes.style.setProperty(имя, о[поле] * знак + 'px');
  стоит.set(mes, о);
}
// Поля слева и справа у сообщений чата одинаковые: новой карточке сразу даём поля прошлой,
// и почти всегда замер их подтверждает — иначе она раскладывалась бы дважды, узкой и широкой.
let обычные = null;
function расставить(сообщения) {
  if (!вкл()) return;
  if (обычные) for (const mes of сообщения) if (mes.isConnected && !стоит.has(mes) && mes.querySelector(ЧТО)) поставить(mes, { ...обычные, сверху: 0, снизу: 0 });
  // Сначала всё меряем, потом всё ставим: длинный чат не раскладывается заново на каждом сообщении.
  const итог = [];
  for (const mes of сообщения) {
    if (!mes.isConnected) continue;
    const о = померить(mes);
    if (о) итог.push([mes, о]);
  }
  for (const [mes, о] of итог) поставить(mes, о);
  if (итог.length) обычные = { слева: итог[итог.length - 1][1].слева, справа: итог[итог.length - 1][1].справа };
}

let режим = 'full';
const экран = typeof window !== 'undefined' && typeof window.matchMedia === 'function' ? window.matchMedia(УЗКИЙ_ЭКРАН) : null;
const вкл = () => режим === 'full' && !!экран && экран.matches;

// Аватарки спрятали, тему сменили, рассуждения свернули, экран повернули — размер
// сообщения или места под текст меняется, и отступы считаются заново до кадра.
const наблюдатель = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver((записи) => {
  if (вкл()) расставить(new Set(записи.map(з => з.target.closest('.mes')).filter(Boolean)));
});
// Сообщение перестало быть последним — стрелок под карточкой больше нет.
const классы = typeof MutationObserver === 'undefined' ? null : new MutationObserver((записи) => {
  if (вкл()) расставить(new Set(записи.map(з => з.target)));
});
const следимые = new WeakSet();

/** Новые карточки ленты: узел — карточка или то, внутри чего она лежит. */
export function раздвинуть(узел) {
  if (!наблюдатель || !узел || !узел.querySelectorAll) return;
  const сообщения = new Set();
  for (const к of узел.matches(ЧТО) ? [узел] : узел.querySelectorAll(ЧТО)) {
    const mes = к.closest('#chat .mes');
    if (!mes) continue;
    сообщения.add(mes);
    // Метка для css/wide.css: в темах с «пузырями» карточка не распирает сообщение.
    if (!mes.classList.contains('hud-mes')) mes.classList.add('hud-mes');
    if (!следимые.has(mes)) {
      следимые.add(mes); наблюдатель.observe(mes); классы?.observe(mes, { attributes: true, attributeFilter: ['class'] });
      // Номер, таймер и токены под аватаркой появляются позже. Столбец растянут на всю
      // высоту сообщения и от них не меняется — следим за самими строчками. Стрелки
      // свайпа у нового ответа Таверна тоже показывает не сразу.
      for (const э of mes.querySelectorAll(':scope > .mesAvatarWrapper > *, ' + СТРЕЛКИ)) наблюдатель.observe(э);
    }
    if (!следимые.has(к.parentElement)) { следимые.add(к.parentElement); наблюдатель.observe(к.parentElement); }
  }
  if (сообщения.size) расставить(сообщения);
}

// Карточки стали шире или уже: «Ещё N из M» и графы — под новую ширину (events.js).
let послеСмены = () => {};
export const приСменеШириныТелефона = (fn) => { послеСмены = fn; };
function обновить() {
  document.documentElement.classList.toggle('hud-mes-full-on', вкл());
  if (вкл()) раздвинуть(document.getElementById('chat'));
}
/** Настройка: 'full' — почти во весь экран, 'text' — по ширине текста. */
export function сменитьШиринуТелефона(значение) {
  const стало = значение === 'text' ? 'text' : 'full', включено = document.documentElement.classList.contains('hud-mes-full-on');
  if (режим === стало && включено === вкл()) return;
  режим = стало;
  обновить();
  послеСмены();
}
if (экран && экран.addEventListener) экран.addEventListener('change', обновить);
// «Свайпы у всех сообщений» в настройках Таверны — класс на body.
if (классы && document.body) {
  let было = свайпыУВсех();
  new MutationObserver(() => { if (было !== свайпыУВсех()) { было = !было; обновить(); } }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
}
