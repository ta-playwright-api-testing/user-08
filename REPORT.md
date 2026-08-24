# Звіт до ДЗ 8 — API testing

Стенд: Azure (`BASE_URL` / `UI_BASE_URL` з префіксом `/dev`), не localhost.
Акаунт і пароль лише в `.env` (файл у `.gitignore`).

## Що прогнано

- `npm test` — проєкти `api` і `api-ui`
- `npm run check` — Prettier + ESLint
- HTML-репорт: `playwright-report/` після прогону, перегляд: `npm run report`

## Завдання 1 — GET міст (без браузера)

| Метод | Шлях |
|---|---|
| GET | `/api/cities` |
| GET | `/api/city/{id}` |

На Azure зараз **11** міст (у README для localhost було 5). Київ — `id: 1`.

Хелпер: `src/api/citiesApi.ts`.

## Завдання 2 — POST логін

| Метод | Шлях |
|---|---|
| POST | `/api/signin` |

Тіло: `{ email, password }` з `process.env` (`?? 'default_password'`).
Успіх: `200`, є `accessToken`, `id`, email збігається.
Невірний пароль: статус `>= 400` (не хардкодимо 401).

Хелпер: `src/api/authApi.ts`.

## Завдання 3 — PUT профіль

| Метод | Шлях |
|---|---|
| GET | `/api/user/{id}` |
| PUT | `/api/user/{id}` |

`Authorization: Bearer <accessToken>`. PUT з повним тілом (`email`, `phone`, `roleName` + поля з GET). Унікальний телефон `+38067` + 7 цифр. Після асерту номер **відновлюється** в `finally`.

Хелпер: `src/api/userProfileApi.ts` (`updateUserProfile()` повертає новий `phone`).

## Завдання 4 — гібрид API + UI

1. Телефон змінюється через PUT (як у завданні 3).
2. Сесія в браузер **до** `goto`: `page.addInitScript` пише в `localStorage`:
   - `accessToken` і `id` (як у завданні)
   - також `refreshToken` і `role` — фронт без них відкриває модалку «Вхід»
3. Профіль:
   - `/user/{id}` — оболонка кабінету («Особистий кабінет»)
   - картка з телефоном — **`/user/{id}/page`**
   - прямий `goto` на `/page` дає 404 Tomcat, тому вкладку відкриваємо кліком «Профіль» у сайдбарі
4. Номер з UI: `.user-phone-data`, порівняння з API (без пробілів).
5. Старий телефон відновлюється в `finally`.

Абсолютні URL через `src/api/config.ts` (`apiUrl` / `uiUrl`): інакше Playwright `baseURL=…/dev` + шлях `/api/…` з’їдає `/dev`.

## Примітки

- `test.skip` знято, `waitForTimeout` немає.
- `DELETE` міст/користувачів не викликається.
