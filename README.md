# dstu-dean-booking

Запись студентов ДГТУ на приём к деканам. Секретарь создаёт периоды приёма, студент выбирает свободное окно и записывается, декан вызывает студентов по очереди и отмечает результат. Администратор ведёт факультеты и учётные записи.

## Состав

| Папка | Что внутри | Подробнее |
|---|---|---|
| `backend/` | API: FastAPI, SQLAlchemy, PostgreSQL | [backend/README.md](backend/README.md) |
| `frontend/` | интерфейс: Angular | [frontend/README.md](frontend/README.md) |

## Роли

- **студент** регистрируется сам, записывается на приём, видит свои записи и уведомления
- **секретарь** ведёт темы обращений и периоды приёма своего факультета
- **декан** вызывает студентов и фиксирует результат приёма
- **администратор** создаёт факультеты и учётные записи, меняет роли

## Быстрый старт

Нужны Docker, Python 3, Node.js и npm.

1. Запустить базу:

   ```bash
   make db
   ```

2. Подготовить и запустить backend:

   ```bash
   cd backend
   python3 -m venv .venv
   .venv/bin/pip install -r requirements.txt
   cd ..
   make run
   ```

   Дождаться запуска (создаются таблицы) и остановить сервер, затем загрузить данные из `db/dump.sql` и запустить снова:

   ```bash
   make restore
   make run
   ```

3. Запустить frontend в другом терминале:

   ```bash
   cd frontend
   npm install
   npm start
   ```

Адреса:

- приложение: http://localhost:4200
- API и Swagger: http://127.0.0.1:8000/docs

## Данные и аккаунты

В репозитории лежит дамп базы `db/dump.sql`: факультеты, деканы, секретари, студенты, темы и периоды приёма. Загружается командой `make restore` (заменяет содержимое базы). Обновить дамп после изменений: `make dump`.

Пароль у всех аккаунтов `qweasdzxc`, кроме `dean2@test.ru` и `secretary2@test.ru` (у них `test12345`).

| Роль | Почта |
|---|---|
| администратор | `admin123@test.ru` |
| декан | `murugova@test.ru`, `abakumova@test.ru`, `panfilov@test.ru`, `dean2@test.ru` |
| секретарь | `dimon@test.ru`, `mentol@test.ru`, `secretary_iivt@test.ru`, `secretary2@test.ru` |
| студент | `koledin@test.ru`, `vasiliev@test.ru`, `kondratiev@test.ru`, `mardanov@mail.ru`, `test1@test.ru` |

## Статус

Миграций и автотестов backend нет. Список недоделок в [backend/README.md](backend/README.md#что-не-сделано).
