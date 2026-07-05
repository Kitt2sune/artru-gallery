# DNS и домены для ARTRU Gallery

## Рекомендуемые домены

| Сервис | Домен | Назначение |
|--------|-------|------------|
| **Фронтенд (сайт)** | `artru.gallery` | Каталог, корзина, кабинет художника, авторизация |
| **Фронтенд (www)** | `www.artru.gallery` | Редирект на `artru.gallery` |
| **Бэкенд (примерочная)** | `fitting.artru.gallery` | FastAPI: загрузка макетов, CV, превью |

Если домен `artru.gallery` занят, замените на свой (например `gallery.example.com` и `fitting.example.com`) в файле `.env`:

```env
FRONTEND_DOMAIN=gallery.example.com
BACKEND_DOMAIN=fitting.example.com
```

## DNS-записи у регистратора

Подставьте **публичный IP вашего сервера** вместо `203.0.113.10` (это пример; укажите реальный IP VPS/выделенного сервера).

| Имя (Host) | Тип | Значение (Value) | TTL |
|------------|-----|------------------|-----|
| `@` или `artru.gallery` | **A** | `203.0.113.10` | 300 |
| `www` | **A** | `203.0.113.10` | 300 |
| `fitting` | **A** | `203.0.113.10` | 300 |

Альтернатива для `www`:

| Имя | Тип | Значение |
|-----|-----|----------|
| `www` | **CNAME** | `artru.gallery` |

## Что отдать администратору / хостингу

Скопируйте и заполните:

```
Проект: ARTRU Gallery
Публичный IP сервера: ___.___.___.___ 

A-запись  artru.gallery           → ___.___.___.___
A-запись  www.artru.gallery       → ___.___.___.___  (или CNAME → artru.gallery)
A-запись  fitting.artru.gallery   → ___.___.___.___

Порты на сервере (firewall): 80/tcp, 443/tcp
```

## Проверка после настройки DNS

```bash
# Должен вернуть IP сервера
nslookup artru.gallery
nslookup fitting.artru.gallery

# После docker compose up -d
curl -I https://artru.gallery
curl https://fitting.artru.gallery/api/health
```

## Запуск на сервере

```bash
cp .env.docker.example .env
# Отредактируйте .env: SERVER_IP, AUTH_SECRET, домены

docker compose up -d --build
```

Caddy автоматически получит сертификаты Let's Encrypt, когда DNS укажет на сервер и порты 80/443 открыты.

## Локально (без доменов)

```bash
docker compose -f docker-compose.yml -f docker-compose.local.yml up -d --build
```

Сайт: http://localhost:3000 · API примерочной: http://localhost:8000/docs
