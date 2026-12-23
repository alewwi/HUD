// hud-manager/fonts.js
//
// Список шрифтов для полей «Шрифт …»: окно «Кастомизация» и приложение
// «Настройки» в телефоне. Отдельным модулем, чтобы телефон не грузил ради
// него всю Кастомизацию с примерами HUD (customize.js — сотни килобайт).

// Шрифты, которых HUD не грузит или в которых нет русских букв: темы их
// называют, а на экране вместо них стоял запасной шрифт браузера. Русский
// двойник того же характера. Настройку не переписываем — подменяем на показе.
const ДВОЙНИКИ = {
  'Cinzel': "'Forum', serif", 'Marcellus': "'Forum', serif", 'Staatliches': "'Russo One', sans-serif",
  'Special Elite': "'PT Mono', monospace", 'Share Tech Mono': "'PT Mono', monospace", 'Orbitron': "'Unbounded', sans-serif",
  'Shadows Into Light': "'Neucha', cursive", 'Shippori Mincho': "'Noto Serif', serif", 'Rye': "'Kelly Slab', cursive",
  'Pirata One': "'Ruslan Display', cursive", 'IM Fell English': "'Cormorant Garamond', serif", 'Metamorphous': "'Underdog', cursive",
  'Eczar': "'Yeseva One', serif",
};
export function живойШрифт(v) {
  const имя = String(v || '').split(',')[0].replace(/['"]/g, '').trim();
  return Object.hasOwn(ДВОЙНИКИ, имя) ? ДВОЙНИКИ[имя] : v;
}
// Первое имя из списка шрифтов, без кавычек: «'Exo 2', sans-serif» → «Exo 2».
export const имяШрифта = (v) => String(живойШрифт(v) || '').split(',')[0].replace(/['"]/g, '').trim();
// Шрифт выбрал человек, а не тема: не «Тема Tavern» и не родной шрифт темы HUD.
export const свойШрифт = (v, родной) => !!v && v !== 'inherit' && живойШрифт(v) !== живойШрифт(родной || 'inherit');

// Вспомогательная функция для генерации опций шрифтов (все поддерживают кириллицу)
export function makeFontOptions(выбран) {
  const selectedVal = живойШрифт(выбран);
  const groups = {
    "Базовые (System)": [
      {v:"inherit", n:"Тема Tavern"}, {v:"system-ui, sans-serif", n:"Системный (Apple/UI)"}, {v:"'Times New Roman', serif", n:"Times New Roman"}, {v:"'Courier New', monospace", n:"Courier New"}, {v:"Arial, sans-serif", n:"Arial"}
    ],
    "Современные & UI (Clean)": [
      {v:"'Roboto', sans-serif", n:"Roboto"}, {v:"'Montserrat', sans-serif", n:"Montserrat"}, {v:"'Open Sans', sans-serif", n:"Open Sans"}, {v:"'Nunito', sans-serif", n:"Nunito"}, {v:"'Comfortaa', cursive", n:"Comfortaa"}, {v:"'Oswald', sans-serif", n:"Oswald"}
    ],
    "Киберпанк & Sci-Fi": [
      {v:"'Jura', sans-serif", n:"Jura (Технический)"}, {v:"'Unbounded', sans-serif", n:"Unbounded (Неоновый)"}, {v:"'Russo One', sans-serif", n:"Russo One (Тяжелый)"}, {v:"'Exo 2', sans-serif", n:"Exo 2 (Космос)"}, {v:"'Rubik Mono One', sans-serif", n:"Rubik Mono (Блок)"}, {v:"'Press Start 2P', cursive", n:"Press Start 2P (Пиксель)"}
    ],
    "Фэнтези & Готика": [
      {v:"'Playfair Display', serif", n:"Playfair (Элегантный)"}, {v:"'Cormorant Garamond', serif", n:"Cormorant (Древний)"}, {v:"'Philosopher', sans-serif", n:"Philosopher (Эльфийский)"}, {v:"'Alice', serif", n:"Alice (Винтаж)"}, {v:"'Lora', serif", n:"Lora (Магический)"}, {v:"'Kurale', serif", n:"Kurale (Сказка)"}, {v:"'Yeseva One', serif", n:"Yeseva One (Парадный)"}, {v:"'Forum', serif", n:"Forum (Античный)"}, {v:"'Noto Serif', serif", n:"Noto Serif (Книжный)"}, {v:"'Yuji Syuku', serif", n:"Yuji Syuku (Кисть)"}, {v:"'Ruslan Display', cursive", n:"Ruslan Display (Устав)"}, {v:"'Underdog', cursive", n:"Underdog (Колдовской)"}, {v:"'PT Mono', monospace", n:"PT Mono (Машинка)"}, {v:"'Kelly Slab', cursive", n:"Kelly Slab (Дизельпанк)"}
    ],
    "Рукописные & Дневник": [
      {v:"'Caveat', cursive", n:"Caveat (Быстрый)"}, {v:"'Pacifico', cursive", n:"Pacifico (Маркер)"}, {v:"'Marck Script', cursive", n:"Marck Script (Каллиграфия)"}, {v:"'Bad Script', cursive", n:"Bad Script (Почерк)"}, {v:"'Neucha', cursive", n:"Neucha (Карандаш)"}, {v:"'Pangolin', cursive", n:"Pangolin (Мягкий)"}, {v:"'Amatic SC', cursive", n:"Amatic SC (Тонкий)"}
    ]
  };
  let html = '';
  for (const [group, fonts] of Object.entries(groups)) {
    html += `<optgroup label="${group}">`;
    for (const f of fonts) {
      html += `<option value="${f.v}" ${selectedVal === f.v ? 'selected' : ''}>${f.n}</option>`;
    }
    html += `</optgroup>`;
  }
  return html;
}
