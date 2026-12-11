# SpeakFlow

Урок Simple Tenses (100 карточек, сессии по 50), слова пользователя, диалог, экзамен, карта ошибок и локальный прогресс. PWA без сборки.

## Запуск

Для проверки на ПК: `python -m http.server 8000`, затем http://localhost:8000. Для Android — HTTPS (GitHub Pages), Chrome → меню → Установить приложение. GitHub: Settings → Pages → Deploy from a branch → main / (root) → Save.

## Hands-free

Скажи ответ, затем `Check my answer` или `Check one more time`. Если браузер завершил распознавание после паузы, приложение возобновляет его с сохранением окончательного текста. Команды: `Repeat question`, `Try again`, `Show answer`, `Explain`, `Next`, `Pause lesson`. Возобновление после паузы — нажатием. Микрофон не активен во время озвучки. Экран удерживается включённым при поддержке Wake Lock.

## Аудио

По умолчанию системный голос; экспериментальная опция Kokoro через CDN с загрузкой модели и резервным системным голосом. Bella, Michael, mix, скорость. Распознавание Web Speech API зависит от браузера и сети; может передавать звук провайдеру распознавания. Нет гарантии работы с заблокированным экраном. Офлайн доступны интерфейс и текстовые уроки после первого открытия. Нет Whisper, APK, Supabase и предварительно сгенерированных файлов в этой версии.

## Offline speech and portable audio (v2.4)
Whisper Tiny English is optional, uses local WASM inference and initial model download; test offline on each device. Audio settings allow preparing all current cards, exporting and importing `.sfaudio` files. No audio or model files are sent to Supabase. Large packs may use significant browser storage. Clear browser storage removes downloaded models and packs.
