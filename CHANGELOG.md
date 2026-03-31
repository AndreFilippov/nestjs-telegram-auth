# Changelog

## [2.0.2] - 2024-12-19

### Fixed
- **Исправлены ошибки ESLint** - `@typescript-eslint/no-unsafe-call` и `@typescript-eslint/no-unsafe-member-access`
- **Улучшена типизация** - добавлены строгие проверки типов в `BaseTelegramUserGuard`
- **Безопасная обработка ошибок** - создан `ErrorUtil` для корректного логирования
- **Дополнительные проверки** - улучшена валидация данных в базовом классе

### Added
- **ErrorUtil** - утилита для безопасной обработки ошибок
- **Улучшенная типизация** - строгие проверки типов во всех методах
- **Дополнительная документация** - `SAFE_GUARD_EXAMPLE.md` с примерами безопасного использования

## [2.0.0] - 2024-12-19

### Added
- **TelegramAuthBotGuard** - новый Guard для авторизации пользователей через Telegram webhook
- **Токены для инжекции Guard'ов** - `TELEGRAM_AUTH_WEBAPP_GUARD` и `TELEGRAM_AUTH_BOT_GUARD`
- **BaseTelegramUserGuard** - базовый класс для создания композитных Guard'ов
- **TelegramUserUtil** - утилиты для работы с пользователями Telegram
- **Примеры композитных Guard'ов** - готовые решения для интеграции с пользователями
- Поддержка всех типов Telegram обновлений:
  - text messages
  - audio messages  
  - location и live location
  - edited messages
  - callback queries
  - inline queries
  - и многие другие типы сообщений
- Расширенные интерфейсы для полной поддержки Telegram Bot API
- Примеры использования для обоих Guard'ов

### Changed
- **TelegramAuthGuard** переименован в **TelegramAuthWebAppGuard** для ясности
- Обновлен модуль для поддержки обоих Guard'ов с токенами
- Расширены интерфейсы для поддержки webhook данных
- Добавлено поле `is_bot` в интерфейс `TelegramUser`

### Breaking Changes
- `TelegramAuthGuard` переименован в `TelegramAuthWebAppGuard`
- Обновлены экспорты модуля
- Изменена версия на 2.0.0 из-за breaking changes

## [1.1.0] - Previous version
- Базовая поддержка Telegram WebApp авторизации

## [1.0.8] - Previous version
- Базовая поддержка Telegram WebApp авторизации
