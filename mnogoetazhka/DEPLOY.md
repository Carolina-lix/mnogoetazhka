# Как выложить сайт в интернет бесплатно

Нужны три бесплатных аккаунта: Upstash (хранит письма), GitHub (хранит код), Render (запускает сайт).

## 1. Upstash: база для писем
1. Зайди на upstash.com и зарегистрируйся (можно через Google или GitHub).
2. Create Database. Имя любое, тип Regional, регион поближе (Europe), тариф Free.
3. На странице базы найди блок **REST API** и скопируй два значения:
   `UPSTASH_REDIS_REST_URL` и `UPSTASH_REDIS_REST_TOKEN`. Они понадобятся на шаге 3. Токен никому не показывай.

## 2. GitHub: загрузить код
1. Зарегистрируйся на github.com.
2. Плюс в правом верхнем углу → New repository. Имя `mnogoetazhka`. Public или Private, любое. Create.
3. На странице репозитория нажми «uploading an existing file».
4. Перетащи в окно **содержимое** папки проекта: папку `public` и файлы `server.js`, `songs.json`, `package.json`, `README.md`, `.gitignore`.
   Файлы `data.json` и `previews.json` загружать не надо (там твои тестовые письма).
5. Внизу нажми Commit changes.

## 3. Render: запустить сайт
1. Зайди на render.com и войди через GitHub.
2. New → Web Service → выбери репозиторий `mnogoetazhka`.
3. Настройки:
   - Language: Node
   - Build Command: `npm install`
   - Start Command: `node server.js`
   - Instance Type: Free
4. В Environment Variables добавь две переменные из шага 1:
   `UPSTASH_REDIS_REST_URL` и `UPSTASH_REDIS_REST_TOKEN`.
5. Create Web Service. Через несколько минут появится адрес вида `https://mnogoetazhka.onrender.com`.

## Что важно знать
- Бесплатный сайт засыпает через 15 минут без посетителей. Первый заход после сна открывается около минуты.
  Письма при этом не пропадают, они в Upstash.
- Чтобы сайт не засыпал, можно завести бесплатный монитор (например, UptimeRobot), который раз в 5 минут
  открывает адрес сайта.
- Ссылка сразу на нужном языке: `https://твой-адрес.onrender.com/?lang=es`
- Обновить сайт: загрузи изменённые файлы в репозиторий на GitHub, Render пересоберёт сайт сам.
- Посетители видят письма друг друга. Сейчас администратора нет, и удалить чужое письмо нельзя.
