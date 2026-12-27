# 💎 BR Custom Forum Bot (@CustomFbot)

Отдельный Telegram-бот для скрипта **BR Custom Forum** с чатом в стиле Telegram и GitHub-интеграцией.

## Запуск

```
cd br_custom_forum_bot
python -m pip install -r requirements.txt
python bot.py
```

Токен задаётся в `.env` (в чат и в репозиторий его не клади). Имя бота — **BR Руководство**. API для скрипта поднимается на `http://<сервер>:8787/api/bcf/*`.

## Чат в стиле Telegram

1. Создай группу в Telegram и добавь туда `@CustomFbot`.
2. Напиши в группе `/chatid` — ID сохранится в `data/bot.db`.
3. Сообщения группы попадают в чат скрипта (вкладка «Чат ТГ»), а сообщения из скрипта отправляются в группу.

### Управление руководством проекта
Две лестницы: **поддержка → админ → следящий за администрацией** и **модерация → команда проекта**. Команда проекта имеет доступ ко всему. Назначение в боте: `/appoint TELEGRAM_ID роль ник`. Повышение и понижение: `/promote ник`, `/demote ник`. Забрать роль, титул и брелок разом: `/revoke ник`. Отдельно: `/givetitle`, `/taketitle`, `/charm`, `/takecharm`.

- **Нарушения и логи:** `/violation ник описание` (автобан в скрипте после `/violimit`, по умолчанию 3), `/logs`, `/violations`, `/fullreport` («кто что делал, были ли нарушения»). Все действия пишутся в SQLite и автоматически уходят в Google Таблицу.
- **Google Таблица / Формы:** `/sheet <URL Apps Script>` и `/form <URL Google Формы>`; готовый мост — [`google_apps_script.gs`](google_apps_script.gs) (onFormSubmit → заявка на модерацию, doPost → строки логов), `/autosheet`, `/apply`.
- Прочие команды: `/start`, `/chatid`, `/bcast`, `/ban`, `/unban`, `/charm`, `/role`, `/title`, `/teampass`, `/modapps`, `/alerts`, `/sync`, `/github`.

## GitHub

`GITHUB_REPO` в `.env` задаёт репозиторий; команда `/github` отдаёт ссылки на код, релизы и Actions. Workflow `.github/workflows/deploy.yml` проверяет синтаксис `BR_Custom_Forum.user.js`, `worker.js` и Python, а при пуше в `main` публикует авторелиз со скриптом (откуда Tampermonkey берёт обновления).
