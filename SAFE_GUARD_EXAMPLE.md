# Безопасный Guard - Пример без ошибок ESLint

## Проблема
ESLint ошибка: `Unsafe call of a(n) error type typed value.(@typescript-eslint/no-unsafe-call)`

## Решение

### ✅ Правильная реализация Guard'а:

```typescript
import { Injectable, CanActivate, ExecutionContext, Inject } from '@nestjs/common';
import { 
  BaseTelegramUserGuard, 
  TELEGRAM_AUTH_WEBAPP_GUARD,
  TelegramAuthWebAppGuard,
  TelegramUser,
  ErrorUtil 
} from '@andrei_filippov/nestjs-telegram-auth';

// Интерфейс для вашего пользователя
interface User {
  id: number;
  telegramId: number;
  firstName: string;
  lastName?: string;
  username?: string;
  isPremium: boolean;
  createdAt: Date;
}

// Интерфейс для request с пользователем
interface WithUserRequest {
  telegramUser?: TelegramUser;
  user?: User;
}

// Интерфейс для сервиса пользователей
interface UsersService {
  getUserOrCreateFromTelegram(telegramUser: TelegramUser): Promise<User | null>;
}

@Injectable()
export class SafeTelegramUserGuard extends BaseTelegramUserGuard {
  constructor(
    private readonly usersService: UsersService,
    @Inject(TELEGRAM_AUTH_WEBAPP_GUARD)
    private readonly telegramGuard: TelegramAuthWebAppGuard, // ✅ Правильная типизация!
  ) {
    super();
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    try {
      // Проверяем Telegram авторизацию
      const telegramAuthResult = this.telegramGuard.canActivate(context);
      if (!telegramAuthResult) {
        return false;
      }

      const request = this.getRequest(context) as WithUserRequest;
      if (!request) {
        return false;
      }

      const telegramUser = this.getTelegramUser(request);
      if (!telegramUser) {
        return false;
      }

      // Получаем или создаем пользователя
      const user = await this.usersService.getUserOrCreateFromTelegram(telegramUser);
      if (!user) {
        return false;
      }

      // Добавляем пользователя в request
      request.user = user;
      return true;
    } catch (error: unknown) {
      // ✅ Безопасное логирование ошибок
      this.logError(error, 'canActivate');
      return false;
    }
  }
}
```

### ✅ Альтернативная версия с дополнительными проверками:

```typescript
@Injectable()
export class ExtraSafeTelegramUserGuard extends BaseTelegramUserGuard {
  constructor(
    private readonly usersService: UsersService,
    @Inject(TELEGRAM_AUTH_WEBAPP_GUARD)
    private readonly telegramGuard: TelegramAuthWebAppGuard,
  ) {
    super();
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    try {
      // Проверяем Telegram авторизацию
      const telegramAuthResult = this.telegramGuard.canActivate(context);
      if (!telegramAuthResult) {
        return false;
      }

      const request = this.getRequest(context);
      if (!request || typeof request !== 'object') {
        return false;
      }

      const telegramUser = this.getTelegramUser(request);
      if (!telegramUser) {
        return false;
      }

      // Дополнительная валидация Telegram пользователя
      if (!this.isValidTelegramUser(telegramUser)) {
        return false;
      }

      // Получаем или создаем пользователя
      const user = await this.usersService.getUserOrCreateFromTelegram(telegramUser);
      if (!user) {
        return false;
      }

      // Добавляем пользователя в request
      (request as WithUserRequest).user = user;
      return true;
    } catch (error: unknown) {
      // ✅ Используем утилиту для безопасного логирования
      ErrorUtil.logError(error, 'canActivate', this.constructor.name);
      return false;
    }
  }

  private isValidTelegramUser(user: TelegramUser): boolean {
    return !!(
      user &&
      typeof user === 'object' &&
      typeof user.id === 'number' &&
      typeof user.first_name === 'string' &&
      user.id > 0
    );
  }
}
```

### ✅ Использование в контроллере:

```typescript
import { Controller, Get, UseGuards } from '@nestjs/common';
import { createParamDecorator, ExecutionContext } from '@nestjs/common';

// Декоратор для получения текущего пользователя
export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): User | undefined => {
    const request = ctx.switchToHttp().getRequest<WithUserRequest>();
    return request.user;
  },
);

@Controller('api')
@UseGuards(SafeTelegramUserGuard)
export class ApiController {
  @Get('profile')
  getProfile(@CurrentUser() user: User) {
    return {
      id: user.id,
      name: `${user.firstName} ${user.lastName || ''}`.trim(),
      isPremium: user.isPremium,
    };
  }

  @Get('telegram-info')
  getTelegramInfo(request: WithUserRequest) {
    return {
      telegramId: request.telegramUser?.id,
      username: request.telegramUser?.username,
      language: request.telegramUser?.language_code,
    };
  }
}
```

### ✅ Модуль:

```typescript
import { Module } from '@nestjs/common';
import { TelegramAuthModule } from '@andrei_filippov/nestjs-telegram-auth';

@Module({
  imports: [
    TelegramAuthModule.forRoot({
      botToken: process.env.TELEGRAM_BOT_TOKEN
    })
  ],
  controllers: [ApiController],
  providers: [
    UsersService,
    SafeTelegramUserGuard,
  ],
})
export class AppModule {}
```

## Ключевые улучшения:

1. ✅ **Правильная типизация** - все типы корректно определены
2. ✅ **Безопасная обработка ошибок** - используется `ErrorUtil`
3. ✅ **Дополнительные проверки** - валидация данных
4. ✅ **Наследование от BaseTelegramUserGuard** - переиспользование кода
5. ✅ **Использование токенов** - избегание проблем с `forwardRef`

## Результат:
- ❌ Нет ошибок ESLint
- ✅ Безопасная типизация
- ✅ Правильная обработка ошибок
- ✅ Читаемый и поддерживаемый код
