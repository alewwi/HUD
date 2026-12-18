// Only bounded codes and counters may enter the report. Never keep the response or request.
import { т } from './i18n.js?v=23.90.100-species.1';

// Только точное совпадение AbortSignal запроса HUD, без глобального "следующего запроса".
export const profileRequests = new WeakMap();

const blocked = /^(content_filter|safety|blocklist|prohibited_content|recitation|spii|image_safety|refusal|blocked|content_policy_violation)$/;
const numeric = n => Number.isSafeInteger(n) && n >= 0 ? n : undefined;
export function usageOf(d) {
  if (d?.hudUsage) return Object.fromEntries(['input','output','reasoning','total'].filter(k => numeric(d.hudUsage[k]) !== undefined).map(k => [k,d.hudUsage[k]]));
  const u = d?.usage || d?.usageMetadata || d?.message?.usage || {};
  const values = {
    input: numeric(u.prompt_tokens ?? u.input_tokens ?? u.promptTokenCount),
    output: numeric(u.completion_tokens ?? u.output_tokens ?? u.candidatesTokenCount),
    reasoning: numeric(u.completion_tokens_details?.reasoning_tokens ?? u.output_tokens_details?.reasoning_tokens ?? u.thoughtsTokenCount),
    total: numeric(u.total_tokens ?? u.totalTokenCount),
  };
  return Object.fromEntries(Object.entries(values).filter(([,v]) => v !== undefined));
}

export function failureCode(err) {
  const msg = String(err?.message || err || '');
  const code = String(err?.code || err?.type || '').toLowerCase();
  if (blocked.test(code) || /content[_ ]filter|content_policy_violation|blocked (?:by|due to) .*?(?:safety|policy)|prompt was blocked/i.test(msg)) return 'blocked';
  if (/context_length_exceeded|context_window_exceeded|prompt_too_long|maximum context length|too many input tokens|input token count .*exceeds|prompt is too long|exceeds (?:the )?(?:model.s )?context (?:window|length)/i.test(code + ' ' + msg)) return 'context';
  if (/failed to fetch|networkerror|connection reset|ECONNRESET|соединение оборвалось|terminated$|network error/i.test(msg)) return 'connection';
  if (/timeout|timed out/i.test(msg)) return 'timeout';
  return '';
}

export function finishOf(d) {
  const ch = d?.choices?.[0], candidate = d?.candidates?.[0];
  const reason = String(ch?.finish_reason || d?.stop_reason || candidate?.finishReason || d?.finish_reason || d?.delta?.stop_reason || d?.delta?.finish_reason || '').trim().toLowerCase();
  const block = d?.promptFeedback?.blockReason;
  if (ch?.message?.refusal || ch?.delta?.refusal || (block && block !== 'BLOCK_REASON_UNSPECIFIED')) return 'blocked';
  if (blocked.test(reason) || failureCode(d?.error) === 'blocked') return 'blocked';
  if (/^(model_context_window_exceeded|context_length_exceeded|context_window_exceeded)$/.test(reason) || failureCode(d?.error) === 'context') return 'context';
  if (d?.error) return failureCode(d.error) || 'api';
  if (reason === 'length' || reason === 'max_tokens') return 'limit';
  return /^(stop|end_turn|stop_sequence|complete)$/.test(reason) ? 'stop' : '';
}

const labels = {
  blocked: 'Провайдер сообщил о блокировке или отказе. Повышать лимит из-за этого не нужно.',
  context: 'Запрос не поместился в контекст модели. Сократите историю и дополнительные материалы.',
  limit: 'Провайдер сообщил о достижении лимита ответа.',
  thinking: 'Лимит ответа исчерпан на рассуждения. Попробуйте уменьшить объём рассуждений.',
  thoughts: 'Пришли только рассуждения. Причина остановки неизвестна.',
  empty: 'Модель вернула пустой ответ. Причина неизвестна.',
  missing: 'Текст получен, но пригодного блока HUD нет. Проверьте формат ответа.',
  partial: 'Блок HUD неполный или повреждён. Причина не подтверждена.',
  connection: 'Связь прервалась до получения полного ответа.',
  timeout: 'Время ожидания ответа истекло.',
  api: 'Сервер вернул ошибку запроса.',
  unknown: 'Причину остановки определить не удалось.',
};

export function diagnosis(d) {
  const finish = finishOf(d);
  const usage = usageOf(d);
  const message = d?.choices?.[0]?.message;
  const thoughts = !!(usage.reasoning || message?.reasoning_content || message?.reasoning || d?.content?.some?.(p => p?.type === 'thinking') || d?.candidates?.[0]?.content?.parts?.some(p => p?.thought));
  const model = d?.model || d?.modelVersion;
  return { ...usage, finish, thoughts, ...(typeof model === 'string' && model ? { model } : {}) };
}

export function reasonFor(r, error) {
  if (['blocked','context','connection','timeout'].includes(r.finish)) return r.finish;
  const code = failureCode(error);
  if (code) return code;
  if (r.finish === 'limit') return !r.text && r.reasoning > 0 && (r.output === r.reasoning || r.output === 0) ? 'thinking' : 'limit';
  if (r.finish === 'api' || r.http >= 400) return 'api';
  if (!r.text && r.thoughts) return 'thoughts';
  if (r.text) return r.started ? 'partial' : 'missing';
  return r.received ? 'empty' : 'unknown';
}

export const explanation = code => т(labels[code] || labels.unknown);
const reports = new WeakMap();
function rows(r) {
  return [
    ['Режим запроса', т(r.light ? 'Облегчённый' : 'Обычный')],
    ['Сообщений в запросе', r.count], ['Символов в запросе', r.chars],
    ['Причина остановки', ({stop:'stop',limit:'length / max_tokens',blocked:'blocked',context:'context'})[r.finish]],
    ['Запрошенный лимит ответа', r.limit], ['Входные токены', r.input],
    ['Токены ответа', r.output], ['Токены рассуждений', r.reasoning],
    ['Всего токенов', r.total], ['Символов ответа', r.text],
    ['Попыток', r.attempts], ['HTTP', numeric(r.http)],
  ].filter(([key,v]) => key !== 'HTTP' || v != null).map(([key,v]) => т(key) + ' — ' + (numeric(v) ?? (['Режим запроса','Причина остановки'].includes(key) && typeof v === 'string' ? v : т('нет данных'))));
}
export function safeReport(r) {
  return ['TavernOS HUD ' + (new URL(import.meta.url).searchParams.get('v') || ''), explanation(r.code), ...(r.attempts > 1 ? [т('Показаны данные последней попытки.')] : []), ...rows(r)].join('\n');
}
export function forAssistant(ctx, question) {
  if (!/(?:hud|худ|генер|пересозда|токен|обрыв|оборва|лимит|ошиб|не появ|не созда|не собир|цензур|сбо[йя]|token|error|generat|fail|cut off)/i.test(question || '')) return '';
  const last = reports.get(ctx?.chat);
  if (!last || !last.valid()) return '';
  return '\nLast failed separate HUD request in this chat. Use only this evidence. Missing counters are unknown. Never infer censorship or a token limit from missing markup. Suggest Diagnostics.' + (last.canRetry ? ' Mention the optional, potentially paid lighter retry (current turn, at most one previous message, enabled snapshot, no extra cards or lorebooks).' : ' No lighter retry is available.') + '\n' + last.text;
}

export function clearProblem(chat, mes) {
  reports.delete(chat);
  mes?.querySelector?.('.hud-failure')?.remove();
}

export function showProblem({ chat, mes, report, valid, retry }) {
  if (!valid()) return;
  const text = safeReport(report);
  reports.set(chat, { text, valid, canRetry: !!retry });
  if (!mes?.isConnected) return;
  mes.querySelector('.hud-failure')?.remove();
  const bar = document.createElement('div');
  bar.className = 'hud-failure';
  bar.style.cssText = 'display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin:8px 0;padding:8px;border:1px solid var(--SmartThemeBorderColor,#8886);border-radius:10px;font-size:.9em';
  const add = (parent,tag,label) => {
    const el = document.createElement(tag);
    el.textContent = label;
    parent.appendChild(el);
    return el;
  };
  const button = (parent,label,fn) => {
    const b = add(parent,'button',т(label));
    b.type = 'button'; b.className = 'menu_button';
    b.style.cssText = 'width:auto;height:auto;white-space:normal;max-width:100%;margin:0;padding:6px 10px';
    b.onclick = e => { e.stopPropagation(); fn(); };
    return b;
  };
  add(bar,'strong',explanation(report.code)).style.flex = '1 1 220px';
  function open(light) {
    if (!valid()) { bar.remove(); return; }
    const d = document.createElement('dialog');
    d.style.cssText = 'width:min(430px,94vw);max-height:85dvh;overflow:auto;padding:18px;color:var(--SmartThemeBodyColor,inherit);background:var(--SmartThemeBlurTintColor,#252530);border:1px solid var(--SmartThemeBorderColor,#8886);border-radius:15px;overflow-wrap:anywhere';
    d.setAttribute('aria-label',т('Диагностика HUD'));
    d.className = 'hud-diagnostic-dialog';
    add(d,'strong',т('Диагностика HUD'));
    add(d,'p',т('Модель') + ' — ' + (report.model || т('нет данных')));
    const pre = add(d,'div',text);
    pre.style.cssText = 'white-space:pre-wrap;user-select:text;line-height:1.45';
    const note = add(d,'p',т('В копии нет названия модели, переписки, имён, ключей и адресов.'));
    const actions = add(d,'div','');
    actions.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap';
    button(actions,'Скопировать отчёт',async () => {
      try { await navigator.clipboard.writeText(text); note.textContent = т('Скопировано'); }
      catch { const range = document.createRange(); range.selectNodeContents(pre); window.getSelection().removeAllRanges(); window.getSelection().addRange(range); note.textContent = т('Выделенный отчёт можно скопировать вручную.'); }
    });
    if (retry) {
      add(d,'p',т('Облегчённый повтор отправит текущую сцену и до одной предыдущей реплики, без дополнительных карточек и лорбуков. Снимок сохранится, если включён. Это новый запрос, он может быть платным.'));
      button(d,'Повторить с облегчённым контекстом',() => {
        d.close();
        if (valid()) retry();
      });
    }
    button(d,'Закрыть',() => d.close());
    d.onclose = () => d.remove();
    document.body.append(d); d.showModal();
    if (light) d.scrollTop = d.scrollHeight;
  }
  button(bar,'Диагностика',() => open(false));
  if (retry) button(bar,'Облегчённый повтор',() => open(true));
  button(bar,'×',() => bar.remove()).setAttribute('aria-label',т('Закрыть'));
  (mes.querySelector('.mes_block') || mes).appendChild(bar);
}
