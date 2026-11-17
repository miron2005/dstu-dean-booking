run:
	cd backend && .venv/bin/python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000

db:
	docker compose up -d db

# сохранить текущие данные из базы в db/dump.sql
dump:
	docker compose exec -T db pg_dump -U deanery --clean --if-exists --no-owner deanery > db/dump.sql

# загрузить данные из db/dump.sql (заменяет содержимое базы)
restore:
	docker compose exec -T db psql -U deanery -d deanery -v ON_ERROR_STOP=1 < db/dump.sql
