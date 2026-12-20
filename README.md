# ComicFlip

Премиальная веб-полка комиксов для телефона (iPhone / Android).

## Запуск на iPhone

**Лучший способ — GitHub Pages или Netlify:**

1. Залей папку `comicflip` на Netlify Drop: https://app.netlify.com/drop  
   или в репозиторий GitHub → Settings → Pages → Deploy from branch.
2. Открой ссылку в **Safari**.
3. Поделиться → **На экран «Домой»**.

Или с компьютера в той же Wi‑Fi:

```bash
npx serve .
```

Открой `http://IP:порт` в Safari на iPhone.

## Что умеет

- Импорт **PDF**, **CBZ/ZIP**, набор **картинок**
- Файлы в **IndexedDB**, прогресс, избранное, полки
- Чтение: свайп / тап, закладка, яркость, не гасить экран
- Режим панелей, опциональный AI-перевод
- Тёмная / светлая тема, акцент

## Файлы

`index.html`, `css/styles.css`, `js/db.js`, `storage.js`, `reader.js`, `app.js`, `ai.js`, `manifest.json`, `sw.js`
