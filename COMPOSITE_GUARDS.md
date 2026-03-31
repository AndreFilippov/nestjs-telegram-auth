# Композитные Guard'ы - Руководство

## Проблема с forwardRef

При использовании `forwardRef` с Guard'ами возникает ошибка ESLint:
```
ESLint: Unsafe return of a value of type error.(@typescript-eslint/no-unsafe-return)
```

## Решение - Использование токенов

### ❌ Неправильно (с forwardRef):
```typescript
@Injectable()
export class UserFromTelegramGuard implements CanActivate {
  constructor(
    private readonly usersService: UsersService,
    @Inject(forwardRef(() => TelegramAuthWebAppGuard)) // ❌ Проблема с ESLint
    private readonly telegramGuard: TelegramAuthWebAppGuard,
  ) {}
}
```

### ✅ Правильно (с токенами):
```typescript
import { 
  BaseTelegramUserGuard, 
  TELEGRAM_AUTH_WEBAPP_GUARD 
} from '@andrei_filippov/nestjs-telegram-auth';

@Injectable()
export class TelegramUserGuard extends BaseTelegramUserGuard {
  constructor(
    private readonly usersService: UsersService,
    @Inject(TELEGRAM_AUTH_WEBAPP_GUARD) // ✅ Без проблем с ESLint!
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

      const request = this.getRequest(context) as WithUserRequest;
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
      this.logError(error, 'canActivate');
      return false;
    }
  }
}
```

## Полный пример

### 1. Интерфейсы
```typescript
interface User {
  id: number;
  telegramId: number;
  firstName: string;
  lastName?: string;
  username?: string;
  isPremium: boolean;
  createdAt: Date;
}

interface WithUserRequest extends TelegramAuthRequest {
  user?: User;
}

interface UsersService {
  getUserOrCreateFromTelegram(telegramUser: TelegramUser): Promise<User | null>;
}
```

### 2. Сервис пользователей
```typescript
@Injectable()
class UsersService implements UsersService {
  async getUserOrCreateFromTelegram(telegramUser: TelegramUser): Promise<User | null> {
    try {
      // Ваша логика работы с БД
      const user: User = {
        id: Math.floor(Math.random() * 1000),
        telegramId: telegramUser.id,
        firstName: telegramUser.first_name,
        lastName: telegramUser.last_name,
        username: telegramUser.username,
        isPremium: telegramUser.is_premium || false,
        createdAt: new Date(),
      };
      
      return user;
    } catch (error) {
      console.error('Error creating/getting user:', error);
      return null;
    }
  }
}
```

### 3. Guard
```typescript
@Injectable()
export class TelegramUserGuard extends BaseTelegramUserGuard {
  constructor(
    private readonly usersService: UsersService,
    @Inject(TELEGRAM_AUTH_WEBAPP_GUARD)
    private readonly telegramGuard: TelegramAuthWebAppGuard,
  ) {
    super();
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    try {
      const telegramAuthResult = this.telegramGuard.canActivate(context);
      if (!telegramAuthResult) return false;

      const request = this.getRequest(context) as WithUserRequest;
      const telegramUser = this.getTelegramUser(request);
      if (!telegramUser) return false;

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

### 4. Контроллер
```typescript
@Controller('api')
@UseGuards(TelegramUserGuard)
export class ApiController {
  @Get('profile')
  getProfile(request: WithUserRequest) {
    return {
      user: request.user,
      telegramUser: request.telegramUser,
    };
  }
}
```

### 5. Модуль
```typescript
@Module({
  imports: [
    TelegramAuthModule.forRoot({
      botToken: process.env.TELEGRAM_BOT_TOKEN
    })
  ],
  controllers: [ApiController],
  providers: [
    UsersService,
    TelegramUserGuard,
  ],
})
export class AppModule {}
```

## Декораторы для удобства

```typescript
export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): User | undefined => {
    const request = ctx.switchToHttp().getRequest<WithUserRequest>();
    return request.user;
  },
);

// Использование:
@Get('profile')
getProfile(@CurrentUser() user: User) {
  return user;
}
```

## Преимущества решения

1. ✅ **Нет ошибок ESLint** - токены решают проблему с `forwardRef`
2. ✅ **Правильная типизация** - все типы корректно определены
3. ✅ **Переиспользование** - базовый класс предоставляет общую функциональность
4. ✅ **Безопасность** - правильная обработка ошибок
5. ✅ **Читаемость** - код понятен и легко поддерживается

## Доступные токены

- `TELEGRAM_AUTH_WEBAPP_GUARD` - для WebApp авторизации
- `TELEGRAM_AUTH_BOT_GUARD` - для Bot webhook авторизации
