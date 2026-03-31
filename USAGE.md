# Руководство по использованию

## TelegramAuthWebAppGuard

Используется для авторизации пользователей через Telegram WebApp. Проверяет подпись данных инициализации.

### Использование

```typescript
import { Controller, Get, UseGuards } from '@nestjs/common';
import { TelegramAuthWebAppGuard } from '@andrei_filippov/nestjs-telegram-auth';
import { TelegramAuthRequest } from '@andrei_filippov/nestjs-telegram-auth';

@Controller('webapp')
@UseGuards(TelegramAuthWebAppGuard)
export class WebAppController {
  @Get('profile')
  getProfile(request: TelegramAuthRequest) {
    return {
      user: request.telegramUser,
      initData: request.telegramInitData
    };
  }
}
```

### С декоратором

```typescript
import { CurrentTelegramUser } from '@andrei_filippov/nestjs-telegram-auth';

@Controller('webapp')
@UseGuards(TelegramAuthWebAppGuard)
export class WebAppController {
  @Get('profile')
  getProfile(@CurrentTelegramUser() user: TelegramUser) {
    return user;
  }
}
```

## TelegramAuthBotGuard

Используется для авторизации пользователей через Telegram webhook. Извлекает информацию о пользователе из различных типов обновлений.

### Использование

```typescript
import { Controller, Post, UseGuards } from '@nestjs/common';
import { TelegramAuthBotGuard } from '@andrei_filippov/nestjs-telegram-auth';
import { TelegramWebhookRequest } from '@andrei_filippov/nestjs-telegram-auth';

@Controller('telegram')
@UseGuards(TelegramAuthBotGuard)
export class TelegramBotController {
  @Post('webhook')
  handleWebhook(@Body() update: TelegramWebhookUpdate, request: TelegramWebhookRequest) {
    const user = request.telegramUser;
    
    // Обработка различных типов сообщений
    if (update.message) {
      return this.handleMessage(update.message, user);
    }
    
    if (update.callback_query) {
      return this.handleCallbackQuery(update.callback_query, user);
    }
    
    return { status: 'ok' };
  }
}
```

### Поддерживаемые типы обновлений

- `message` - обычные сообщения (text, audio, location, etc.)
- `edited_message` - отредактированные сообщения
- `channel_post` - сообщения в канале
- `edited_channel_post` - отредактированные сообщения в канале
- `inline_query` - inline запросы
- `chosen_inline_result` - выбранные inline результаты
- `callback_query` - callback запросы
- `shipping_query` - запросы доставки
- `pre_checkout_query` - pre-checkout запросы
- `poll_answer` - ответы на опросы
- `my_chat_member` - обновления участников чата
- `chat_member` - обновления участников чата
- `chat_join_request` - запросы на присоединение к чату

## Настройка модуля

```typescript
import { TelegramAuthModule } from '@andrei_filippov/nestjs-telegram-auth';

@Module({
  imports: [
    TelegramAuthModule.forRoot({
      botToken: 'YOUR_BOT_TOKEN'
    })
  ]
})
export class AppModule {}
```

## Переменные окружения

- `TELEGRAM_BOT_TOKEN` - токен вашего Telegram бота
- `TELEGRAM_WEBHOOK_SECRET` - секретный токен для webhook (опционально)

## Композитные Guard'ы

Библиотека предоставляет инструменты для создания композитных Guard'ов, которые объединяют авторизацию Telegram с логикой работы с пользователями.

### Использование токенов (рекомендуемый подход)

```typescript
import { Injectable, CanActivate, ExecutionContext, Inject } from '@nestjs/common';
import { 
  BaseTelegramUserGuard, 
  TELEGRAM_AUTH_WEBAPP_GUARD,
  TelegramAuthWebAppGuard,
  TelegramUser 
} from '@andrei_filippov/nestjs-telegram-auth';

@Injectable()
export class TelegramUserGuard extends BaseTelegramUserGuard {
  constructor(
    private readonly usersService: UsersService,
    @Inject(TELEGRAM_AUTH_WEBAPP_GUARD)
    private readonly webAppGuard: TelegramAuthWebAppGuard, // ✅ Правильная типизация!
  ) {
    super();
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    try {
      // Проверяем Telegram авторизацию
      const canActivate = this.webAppGuard.canActivate(context);
      if (!canActivate) return false;

      const request = this.getRequest(context);
      if (!request) return false;

      const telegramUser = this.getTelegramUser(request);
      if (!telegramUser) return false;

      // Получаем или создаем пользователя в системе
      const user = await this.usersService.getUserOrCreateFromTelegram(telegramUser);
      if (!user) return false;

      request.user = user;
      return true;
    } catch (error: unknown) {
      this.logError(error, 'canActivate');
      return false;
    }
  }
}
```

### Универсальный композитный Guard

```typescript
import { 
  TelegramUserCompositeGuard,
  TELEGRAM_AUTH_WEBAPP_GUARD,
  TELEGRAM_AUTH_BOT_GUARD 
} from '@andrei_filippov/nestjs-telegram-auth';

@Injectable()
export class MyTelegramUserGuard extends TelegramUserCompositeGuard {
  constructor(
    usersService: UsersService,
    @Inject(TELEGRAM_AUTH_WEBAPP_GUARD) webAppGuard: any,
    @Inject(TELEGRAM_AUTH_BOT_GUARD) botGuard: any,
  ) {
    super(usersService, webAppGuard, botGuard);
  }
}
```

### Утилиты для работы с пользователями

```typescript
import { TelegramUserUtil } from '@andrei_filippov/nestjs-telegram-auth';

// Извлечение пользователя из webhook обновления
const user = TelegramUserUtil.extractUserFromUpdate(update);

// Получение полного имени
const fullName = TelegramUserUtil.getFullName(user);

// Получение отображаемого имени
const displayName = TelegramUserUtil.getDisplayName(user);

// Проверка премиум статуса
const isPremium = TelegramUserUtil.isPremium(user);
```

## Безопасность

- WebApp Guard проверяет подпись данных инициализации
- Bot Guard может проверять секретный токен webhook (если настроен)
- Все Guard'ы проверяют наличие токена бота
- Токены для инжекции Guard'ов избегают проблем с `forwardRef`
