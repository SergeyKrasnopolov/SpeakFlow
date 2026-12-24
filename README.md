# SpeakSkill (formerly SpeakFlow)

The repository, site URL, PWA ID, local storage keys, account sync and audio pack formats remain unchanged for compatibility.

## License

**Proprietary software — all rights reserved.** Official releases may be used for personal noncommercial learning and evaluation under the [SpeakSkill Proprietary Personal Use License](LICENSE). Public source availability is not an open-source license. Independent copying, modification, building, redistribution and commercial exploitation are not authorized, subject to mandatory law, GitHub platform permissions and third-party rights.

Third-party components retain their own licenses; see [Third-party notices](THIRD_PARTY_NOTICES.md).

**Лицензия:** официальную версию можно использовать для личного некоммерческого обучения и тестирования. Самостоятельное копирование, изменение, сборка, распространение и коммерческое использование защищённого кода не разрешены, с учётом обязательных исключений закона, правил GitHub и лицензий сторонних компонентов.

Урок Simple Tenses (100 карточек, сессии по 50), слова пользователя, диалог, экзамен, карта ошибок и локальный прогресс. PWA без сборки.

## Запуск

Для проверки на ПК: `python -m http.server 8000`, затем http://localhost:8000. Для Android — HTTPS (GitHub Pages), Chrome → меню → Установить приложение. GitHub: Settings → Pages → Deploy from a branch → main / (root) → Save.

## Hands-free

Скажи ответ, затем `Check my answer` или `Check one more time`. Если браузер завершил распознавание после паузы, приложение возобновляет его с сохранением окончательного текста. Команды: `Repeat question`, `Try again`, `Show answer`, `Explain`, `Next`, `Pause lesson`. Возобновление после паузы — нажатием. Микрофон не активен во время озвучки. Экран удерживается включённым при поддержке Wake Lock.

## Аудио

По умолчанию системный голос; экспериментальная опция Kokoro через CDN с загрузкой модели и резервным системным голосом. Bella, Michael, mix, скорость. Распознавание Web Speech API зависит от браузера и сети; может передавать звук провайдеру распознавания. Нет гарантии работы с заблокированным экраном. Офлайн доступны интерфейс и текстовые уроки после первого открытия. Нет Whisper, APK, Supabase и предварительно сгенерированных файлов в этой версии.

## Offline speech and portable audio (v2.4)
Whisper Tiny English is optional, uses local WASM inference and initial model download; test offline on each device. Audio settings allow preparing all current cards, exporting and importing `.sfaudio` files. No audio or model files are sent to Supabase. Large packs may use significant browser storage. Clear browser storage removes downloaded models and packs.

## v3.0.2 — Prompt language and retry
Russian translation prompts or English sentence-building instructions, saved per device. The answer remains English. Optional matching time markers (including every day) are accepted. Nine supplemental it cards cover all three tenses and sentence types; existing progress is retained. The retry button clears the draft and starts speech recognition again. Audio preloading remains active without the technical status line on lesson cards.

## v3.0.3 — Russian audio packs
Audio packs can generate English answers and prompts (Kokoro), Russian prompts (Supertonic 3), or both. The Russian model is optional and approximately 400 MB; generate on a PC, then export/import the .sfaudio pack on a phone. Playback prefers cached Russian prompts; without a cached recording, the system Russian voice remains available. No microphone audio or prompt text is sent to the model host. Model files are fetched directly from the pinned upstream revision. The model is subject to Open RAIL-M; see its license before enabling generation. English-only packs remain compatible.

## v3.0.4 — SpeakSkill
New display name, with existing progress and audio packs retained.

## v3.0.7 — All English audio
Audio settings → Audio packs → Озвучить все карточки · Kokoro (EN) selects Kokoro and prepares missing English prompts, answer variants and feedback for the current card collection and selected voice/speed. Ready files are reused; export/import transfers the cache between devices. Russian prompts remain a separate Supertonic 3 scope. The model and generated audio are stored on the device, not automatically bundled with the web release.


## v3.0.22 — Проверка со второй попытки
Первая неудачная проверка не влияет на статистику. Если следующая попытка правильная, карточка засчитывается как верная. Распознанный текст остаётся в поле ответа, пока пользователь не начнёт говорить снова или не исправит его клавиатурой. Нажатие на поле временно отключает микрофон, но сохраняет режим «Без рук»; Enter или «Проверить» продолжает урок.
