/**
 * BR Custom Forum · мост Google Таблица + Google Формы ↔ Telegram-бот
 *
 * Установка:
 * 1. Создай Google Таблицу «Логи BR Custom Forum».
 * 2. Расширения → Apps Script, вставь этот код.
 * 3. ВАРЫ: BOT_API — https://<твой-сервер>:8787, FORM_URL — ссылка на Google Форму.
 * 4. Развернуть → Новое развёртывание → Веб-приложение:
 *    «Выполнять как: Я», «Доступ: Кто угодно» → скопируй URL.
 * 5. В боте: /sheet <URL веб-приложения>, /form <URL Google Формы>.
 * 6. В Google Форме: Ответы → Apps Script → триггер onFormSubmit.
 */

const BOT_API = 'http://127.0.0.1:8787'; // замени на адрес сервера с ботом
const SHEET_NAME = 'Логи';
const COLUMNS = ['Время', 'Кто', 'Действие', 'Цель', 'Подробности', 'Нарушение правил', 'Отправлено'];

function sheet_(name, columns) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(columns);
    sh.setFrozenRows(1);
  }
  return sh;
}

function getSheet_() {
  return sheet_(SHEET_NAME, COLUMNS);
}

// Бот → Таблица
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents || '{}');
    if (data.type === 'log' && data.row) {
      const r = data.row;
      getSheet_().appendRow([
        r.ts || '', r.actor || '', r.action || '', r.target || '',
        r.detail || '', r.violation ? 'ДА' : 'НЕТ', 'ДА'
      ]);
      return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
    }
    if (data.type === 'summary') {
      const sh = sheet_('Сводка', ['Ник', 'Роль', 'Действий', 'Нарушений', 'Нарушал правила', 'Что делал', 'Обновлено']);
      sh.clearContents();
      sh.appendRow(['Ник', 'Роль', 'Действий', 'Нарушений', 'Нарушал правила', 'Что делал', 'Обновлено']);
      (data.rows || []).forEach(function (row) {
        sh.appendRow([row.nick || '', row.role || '', row.actions || 0, row.violations || 0, row.broke || 'НЕТ', row.what || '', data.updated || '']);
      });
      return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
    }
    if (data.type === 'roster') {
      const sh = sheet_('Состав', ['Ник', 'Роль', 'Титул', 'Брелок', 'Бан в скрипте', 'Нарушений', 'Нарушал правила', 'Обновлено']);
      sh.clearContents();
      sh.appendRow(['Ник', 'Роль', 'Титул', 'Брелок', 'Бан в скрипте', 'Нарушений', 'Нарушал правила', 'Обновлено']);
      (data.rows || []).forEach(function (row) {
        sh.appendRow([row.nick || '', row.role || '', row.title || '', row.charm || '', row.banned || 'НЕТ', row.violations || 0, row.broke || 'НЕТ', data.updated || '']);
      });
      return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
    }
    return ContentService.createTextOutput(JSON.stringify({ ok: false })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: String(err) })).setMimeType(ContentService.MimeType.JSON);
  }
}

// Google Форма → Бот (заявка на модерацию)
function onFormSubmit(e) {
  const answers = (e && e.namedValues) || {};
  const pick = (...keys) => {
    for (const k of keys) if (answers[k] && answers[k].length) return String(answers[k][0]);
    return '';
  };
  const payload = {
    nick: pick('Ник', 'Никнейм', 'Nick', 'Имя'),
    text: [pick('Обоснование', 'Почему', 'Комментарий', 'О себе'), JSON.stringify(answers)].filter(Boolean).join('\n').slice(0, 1400)
  };
  try {
    UrlFetchApp.fetch(BOT_API + '/api/bcf/google-form', {
      method: 'post', contentType: 'application/json',
      payload: JSON.stringify(payload), muteHttpExceptions: true
    });
  } catch (err) {
    Logger.log('Не удалось отправить заявку боту: ' + err);
  }
}
