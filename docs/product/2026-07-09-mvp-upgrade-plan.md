# Marven MVP: доводка до рабочего личного MVP + Библиотека программ из Google Sheet

## Context

Marven (Conscious Life) — Expo/React Native приложение для работы с эмоциональными блоками через MetaTrack (Макротрек 2.0), сегментацию намерений, Мастерскую и трекинг блоков (Active/Softened/Released). Кодовая база на удивление в хорошем состоянии: все 19 экранов реализованы, стейт с валидацией и AsyncStorage-персистентностью работает, MetaTrack-плеер на expo-audio играет правильный трек (assets/audio/metatrack.wav побайтово = Макротрек 2.0 из docs/info).

Чего не хватает для «моего базового использования» (по словам пользователя):
1. **Библиотека программ** — главное отсутствующее. В `docs/info/structure example for emotions/important.md` найдена ссылка на Google Sheet (https://docs.google.com/spreadsheets/d/1KOWzAY7ALbEU7_vGEKXZAoYOe3BlYVhUUEa8y2Qxx6E) — уже скачана в scratchpad (`sheet.xlsx`). 15 вкладок: Ежедневник, Бэктрек, Психосоматика, Здоровье (233), Связь с Создателем (113), Создание Реальности (142), Род/взросление (112), Границы (166), Финансы (186), Успех (184), Отношения (235), Материнство/отцовство (110), Красота и стройность (149), ГК 12 (101, генные ключи), Исцеление (235, дубль Здоровья с заполненными статусами). Структура строки: Программа | Актуальность (✔) | Статус (✔/Х/▶) | Комментарий. Этой базы в приложении нет вообще.
2. **Онбординг не гейтится** — флага завершения нет, табы доступны сразу.
3. **Баги персистентности** — New Segment и Evening Workshop собирают ввод и выбрасывают его.
4. **Протокол №1 (работа раз в день)** — вечерней сессии рассоздания накопленных за день блоков нет.
5. **Вторичные выгоды (протокол диагностики №4)** — нет.
6. **112 МБ WAV** в бандле; шаблонный мусор Expo; `.pnpm-store/` в репо.

Решения пользователя (подтверждены): интерфейс EN + база EN (переводим), в MVP входят Библиотека программ + Ежедневник + Вторичные выгоды (без AI, всё локально), генные ключи — заложить структуру + ГК 12 как пример, остальные ключи добавим позже.

## Phase 0 — Чистка и оптимизация

- Удалить: `app/modal.tsx`, `components/EditScreenInfo.tsx`, `components/StyledText.tsx`, `components/ExternalLink.tsx`, `components/useClientOnlyValue.ts(.web.ts)`; `components/Themed.tsx` оставить только если останется нужен `+not-found.tsx` (упростить not-found без Themed и удалить Themed).
- Удалить `.pnpm-store/` из репо, добавить в `.gitignore` (`.pnpm-store/`, `.expo/` уже?/проверить).
- Аудио: `afconvert -f m4af -d aac -b 192000 assets/audio/metatrack.wav assets/audio/metatrack.m4a`, заменить require в `app/metatrack/session/[blockId].tsx:11`, удалить WAV (−~100 МБ бандла). Убрать хардкод длительности 600 c — брать `player.duration` с фолбэком.
- Зависимости: попробовать убрать `react-native-worklets` и `react-native-reanimated` (импорт только side-effect в `app/_layout.tsx`); если что-то из expo-стека их требует — оставить (reanimated 4 требует worklets, удалять только парой). Проверить запуском.
- НЕ трогать: `+html.tsx`, `(tabs)/index.tsx` (редирект).

## Phase 1 — Багфиксы существующих флоу

- **Онбординг-гейт**: добавить в AppState `onboarding: { completed: boolean; path?: 'clear'|'discover'|'release' }` (+ миграция в `normalizePersistedState`, state/AppState.tsx). В `app/_layout.tsx` — redirect на onboarding, если не завершён; проставлять `completed=true` на «Begin Today's Practice» в `onboarding/your-plan.tsx` и в конце release-пути (после первого MetaTrack Result). Кнопку «I already have an account» на welcome убрать (мертвая, аккаунтов нет).
- **New Segment** (`app/practice/new-segment.tsx:27`): при сохранении вызывать `addJournalEntry({ kind: 'segment', content })`.
- **Evening Workshop** (`app/practice/evening-workshop.tsx:42`): сохранять `addJournalEntry({ kind: 'workshop', ... })`.
- **Result/intensity противоречие** (`app/metatrack/result/[sessionId].tsx:36-40`): если выбран «It dissolved», а afterIntensity > 1 — мягко синхронизировать (выбор «dissolved» подтягивает слайдер к 0/1, либо статус считать по слайдеру и показать подсказку). Взять простой вариант: selectedResult управляет слайдером-подсказкой, статус считается из интенсивности, «dissolved» при intensity>1 даёт Softened.
- **Путь «I feel bad» в онбординге**: после первого MetaTrack Result создавать дефолтное намерение "I want to feel calm and safe in my body", если намерения нет (по docs/product/plan.md Flow 1).
- **Intentions tab**: убрать захардкоженные desired states — выводить реальные данные (namерение + связанные блоки из стора).

## Phase 2 — Библиотека программ (ключевая фича)

Данные:
- Извлечь все программы из `scratchpad/sheet.xlsx` скриптом в JSON, перевести на английский батчами. Итог: `constants/programLibrary.ts` (или `assets/data/program-library.json`) — массив `{ id, sphere, text }`.
- Сферы (EN): Health & Healing (слить «Здоровье»+«Исцеление», дедуп по тексту), Money & Finances, Relationships, Success & Self-Worth, Boundaries & Ego, Family Lineage & Maturity, Parenthood, Beauty & Body, Creating Reality & Life, Connection with the Creator, Gene Keys (ГК 12 как пример, категория расширяемая — id ключа в данных). Психосоматика в таблице пустая — сферу не создавать, оставить капчур через Daily flow.
- ~1600–1900 записей; перевод выполнять при имплементации порциями, «Комментарий»-колонку не переносить.

Модель (state/AppState.tsx):
- В `Block` добавить опциональные `source?: 'feeling'|'library'|'secondary_gain'|'daily'` и `libraryProgramId?: string` (+ валидация и миграция).
- Отметки библиотеки хранить в сторе: `libraryMarks: Record<programId, { resonates: boolean; blockId?: string }>` — чтобы каталог показывал прогресс по сфере (сколько отработано = блоки Released).

UI:
- Новый экран `app/library.tsx` (список сфер с прогрессом «X of N released») → `app/library/[sphereId].tsx`: чеклист программ; тап «Resonates» → создаётся Block (title=текст программы, intensity вводится в лайтовом шите) → кнопка Start MetaTrack ведёт в существующий `metatrack/session/[blockId]`. Статус программы в списке отражает статус блока (Active ▶ / Released ✔-переиспользуем существующие бейджи).
- Точки входа: карточка «Program Library» на Today и кнопка «Explore library» на Blocks tab (рядом с Add block).

## Phase 3 — Ежедневник (протокол №1) и Вторичные выгоды (протокол №4)

- **Evening Release session** (`app/practice/evening-release.tsx`): показывает блоки со `createdAt` за сегодня (+ все Active, отсортированы по интенсивности, как велит протокол «работай с самыми сильными»), пользователь идёт по ним по одному через существующую MetaTrack-сессию. В Today's Plan пункт «MetaTrack Release» линкуется сюда. Пустое состояние: «No charged material captured today».
- Быстрый капчур уже есть (emotional-support flow) — добавить на Today мягкий промпт «Did you notice any emotional block today?» если сегодня блоков не создано.
- **Secondary Gains** (`app/practice/secondary-gains.tsx`): guided-флоу без AI: 1) опиши повторяющуюся ситуацию (текст); 2) чеклист типовых вторичных выгод (статический список ~20: safety, familiar identity, avoiding responsibility, getting attention/sympathy, protection from risk, permission not to choose, justification for inaction, control...; формулировки из протокола и контекст-дока §9); 3) отмеченные превращаются в блоки (`source: 'secondary_gain'`, title = «Hidden benefit: X»); 4) предлагается Release. Добавить в Practices Library карточку.
- Practices Library (`app/practices.tsx`): добавить карточки Secondary Gains и Evening Release, линковать на реальные флоу (сейчас часть карточек read-only).

## Phase 4 — Полировка

- Тон прогресса: проверить `progress.tsx` на «финансовые» формулировки, заменить на «Average intensity reduced by 40%» стиль (по docs/product/10).
- Копирайтинг кнопок в глубоких флоу: «Work with this feeling»/«Release this block» вместо «I feel bad» вне quick actions.
- Пустые состояния: Library/Evening Release/Blocks. Сид-данные оставить только для первого запуска (уже так).

## Verification

1. `pnpm install && npx tsc --noEmit` — без ошибок.
2. Запуск web-версии (`npx expo start --web` через preview): пройти онбординг всеми тремя путями; убедиться, что до завершения онбординга табы недоступны, после — доступны и флаг переживает перезагрузку.
3. Полный цикл: Library → отметить программу → блок создан → MetaTrack сессия (m4a играет, длительность реальная) → Result → статус Released, отметка видна в библиотеке.
4. New Segment и Evening Workshop → записи появляются в Journal и переживают reload.
5. Evening Release показывает созданные сегодня блоки; Secondary Gains создаёт блоки.
6. Убедиться, что после удаления reanimated/worklets приложение стартует на iOS-симуляторе (или вернуть пару обратно).

## Отложено (не в этом MVP)

Остальные генные ключи (ждём документы), AI-интеграция (вторичные выгоды через Claude API), психосоматика как модуль, протокол на просыпании/триггерный массаж/доски садху (advanced, офлайн), Supabase/аккаунты, push-уведомления «А ты записала блоки?» (кандидат на следующий шаг), монетизация.
