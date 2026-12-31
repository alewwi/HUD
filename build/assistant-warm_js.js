/* TavernOS HUD: built by build.mjs - edit the sources, not this file. */ const __hudUrl = globalThis.__hudUrl;
export const __webpack_esm_id__ = "assistant-warm_js";
export const __webpack_esm_ids__ = ["assistant-warm_js"];
export const __webpack_esm_modules__ = {

  "./assistant-warm.js"
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

  __webpack_require__.d(__webpack_exports__, {
    "прогреть": () => (  прогреть)
  });









const НАЧЕРТАНИЯ = ['400', '700', 'italic 400', 'italic 700'];
const БУКВЫ = 'АяёAz';
const НЕ_СРАЗУ = 4000;

let начато = false, готово = '', идёт = false;

const вПростое = (f) => { if (typeof requestIdleCallback === 'function') requestIdleCallback(() => f(), { timeout: 5000 }); else setTimeout(f, 300); };

async function шрифты() {
  if (идёт) return;
  const семья = getComputedStyle(document.body).fontFamily;

  const что = семья + '|' + document.fonts.size;
  if (!семья || что === готово) return;
  готово = что;
  идёт = true;

  await Promise.allSettled(НАЧЕРТАНИЯ.map(н => document.fonts.load(`${н} 16px ${семья}`, БУКВЫ)));
  идёт = false;
}


function прогреть(загрузить) {
  if (начато) return;
  начато = true;
  setTimeout(() => вПростое(() => { Promise.resolve().then(загрузить).catch(e => console.debug('[TavernOS HUD] ассистент заранее', e)); }), НЕ_СРАЗУ);
  if (!document.fonts?.load) return;
  const позже = () => вПростое(() => { шрифты().catch(() => { идёт = false; }); });

  document.fonts.addEventListener?.('loadingdone', позже);
  позже();
}




  }

};
