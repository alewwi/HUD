// hud-manager/cue-sources.js
//
// Откуда взялась живая деталь: какие поля прошлого HUD её вызвали. HUD
// запоминает это вместе с деталью (turn-notes.js), чтобы ассистент объяснял
// реакцию фактом: «в запросе была просьба показать боль, потому что в HUD порез».

// Примета → поля человека. «Код.метка» — только эта метка поля («Bs.sat»),
// «@Wt», «@ad» — сцена и бой.
const ПОЛЯ = {
  hunger: ['Bs.sat'], sated: ['Bs.sat'], tired: ['Bs.eng'], stress: ['Bs.str'],
  thirst: ['Ph', 'H', 'Ill'], pain: ['Ill', 'H'], hang: ['Ph', 'H', 'Ill'], tipsy: ['Ph', 'B'],
  stim: ['Ill'], crash: ['Ill'], aphro: ['Ill'], cold: ['@Wt', 'L', 'C'], heat: ['@Wt', 'L', 'C'],
  mens: ['Mns'], foll: ['Mns'], ovu: ['Mns'], pms: ['Mns'], period: ['Mns'],
  preg: ['Prg.wk'], kick: ['Prg.wk'], bhx: ['Prg.wk'], nest: ['Prg.wk'], belly: ['Prg.wk'], crave: ['Prg.crv'],
  ms: ['A'], skill: ['A'], hungry: ['Nds.fed'], sleepy: ['Nds.slp'], dpr: ['Nds.dpr'], teeth: ['A', 'H'], colic: ['A', 'H'], night: ['A', 'Nds.slp'],
  milk: ['Pp'], marks: ['Mrk'], adren: ['@ad'], ovscent: ['Ov'], ovmate: ['Ov'], ovapart: ['Ov'],
  desire: ['Ph'], fetish: ['Ft'], kink: ['Kn'], first: ['SxC'], firstafter: ['SxC'], org: ['Org'], size: ['W', 'UW'], long: ['Dur', 'Rnd'], after: ['ND'],
};
const ПУСТО = /^(?:|empty|none|null|nc|n\/a|нет|[—–-])$/i;
const строкой = (v) => (v === null || v === undefined ? '' : Array.isArray(v) ? v.map(строкой).filter(Boolean).join('; ') : typeof v === 'object' ? Object.entries(v).map(([к, x]) => `${к}: ${строкой(x)}`).join('; ') : String(v)).trim();
const коротко = (s, n = 160) => (s.length > n ? s.slice(0, n).replace(/\s+\S*$/u, '') + '…' : s);
function меткаПоля(s, код) {
  for (const ч of s.split(/[;|]/)) { const i = ч.search(/[:：]/); if (i > 0 && ч.slice(0, i).trim().toLowerCase() === код.toLowerCase()) return ч.slice(i + 1).trim(); }
  return '';
}

/** Поля HUD, из-за которых примета: [{ поле: 'Ill', метка: '', текст }]. деталь — о чём она («порез ладони»). */
export function истокПриметы(к, человек, снимок = null, деталь = '') {
  const out = [];
  for (const код of ПОЛЯ[к] || []) {
    if (код === '@Wt' || код === '@ad') {
      const s = строкой(код === '@Wt' ? снимок?.sc?.Wt : снимок?.cb?.ad);
      if (!ПУСТО.test(s)) out.push({ поле: код === '@Wt' ? 'sc/Wt' : 'cb/ad', метка: '', текст: коротко(s) });
      continue;
    }
    const [поле, метка = ''] = код.split('.');
    let s = строкой(человек && человек[поле]);
    if (метка) s = меткаПоля(s, метка);
    // Несколько болезней в поле — та, о которой деталь.
    else if (деталь && s.includes('|')) { const слово = String(деталь).toLowerCase().split(/[^\p{L}]+/u).find(w => w.length > 3); s = (слово && s.split('|').find(ч => ч.toLowerCase().includes(слово.slice(0, Math.max(4, слово.length - 2))))) || s; }
    s = s.trim();
    if (!ПУСТО.test(s)) out.push({ поле, метка, текст: коротко(s) });
  }
  return out.slice(0, 2);
}
