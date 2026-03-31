import { Injectable, CanActivate, ExecutionContext, Inject } from '@nestjs/common';
import { BaseTelegramUserGuard } from '../guards/base-telegram-user.guard';
import { TelegramUser } from '../interfaces';
import { TELEGRAM_AUTH_WEBAPP_GUARD, TELEGRAM_AUTH_BOT_GUARD } from '../telegram-auth.module';

/**
 * Пример композитного Guard'а для работы с пользователями
 * Использует токены вместо forwardRef для избежания проблем с ESLint
 */
@Injectable()
export class TelegramUserCompositeGuard extends BaseTelegramUserGuard {
  constructor(
    private readonly usersService: any, // Замените на ваш UsersService
    @Inject(TELEGRAM_AUTH_WEBAPP_GUARD)
    private readonly webAppGuard: any,
    @Inject(TELEGRAM_AUTH_BOT_GUARD)
    private readonly botGuard: any,
  ) {
    super();
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    try {
      const request = this.getRequest(context);
      
      // Определяем тип запроса и используем соответствующий Guard
      const isWebAppRequest = this.isWebAppRequest(request);
      const isBotRequest = this.isBotRequest(request);

      if (isWebAppRequest) {
        return await this.handleWebAppRequest(context, request);
      } else if (isBotRequest) {
        return await this.handleBotRequest(context, request);
      }

      return false;
    } catch (error: unknown) {
      this.logError(error, 'canActivate');
      return false;
    }
  }

  private async handleWebAppRequest(context: ExecutionContext, request: any): Promise<boolean> {
    // Проверяем WebApp авторизацию
    const canActivate = this.webAppGuard.canActivate(context);
    if (!canActivate) return false;

    // Получаем Telegram пользователя
    const telegramUser = this.getTelegramUser(request);
    if (!telegramUser) return false;

    // Получаем или создаем пользователя в системе
    const user = await this.usersService.getUserOrCreateFromTelegram(telegramUser);
    if (!user) return false;

    // Добавляем пользователя в request
    request.user = user;
    return true;
  }

  private async handleBotRequest(context: ExecutionContext, request: any): Promise<boolean> {
    // Проверяем Bot авторизацию
    const canActivate = this.botGuard.canActivate(context);
    if (!canActivate) return false;

    // Получаем Telegram пользователя
    const telegramUser = this.getTelegramUser(request);
    if (!telegramUser) return false;

    // Получаем или создаем пользователя в системе
    const user = await this.usersService.getUserOrCreateFromTelegram(telegramUser);
    if (!user) return false;

    // Добавляем пользователя в request
    request.user = user;
    return true;
  }

  private isWebAppRequest(request: any): boolean {
    return !!request.headers['x-telegram-init-data'];
  }

  private isBotRequest(request: any): boolean {
    return request.method === 'POST' && 
           request.headers['content-type']?.includes('application/json') &&
           request.body?.update_id;
  }
}

/**
 * Упрощенный Guard только для WebApp
 */
@Injectable()
export class TelegramWebAppUserGuard extends BaseTelegramUserGuard {
  constructor(
    private readonly usersService: any,
    @Inject(TELEGRAM_AUTH_WEBAPP_GUARD)
    private readonly webAppGuard: any,
  ) {
    super();
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    try {
      // Проверяем WebApp авторизацию
      const canActivate = this.webAppGuard.canActivate(context);
      if (!canActivate) return false;

      const request = this.getRequest(context);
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

/**
 * Упрощенный Guard только для Bot
 */
@Injectable()
export class TelegramBotUserGuard extends BaseTelegramUserGuard {
  constructor(
    private readonly usersService: any,
    @Inject(TELEGRAM_AUTH_BOT_GUARD)
    private readonly botGuard: any,
  ) {
    super();
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    try {
      // Проверяем Bot авторизацию
      const canActivate = this.botGuard.canActivate(context);
      if (!canActivate) return false;

      const request = this.getRequest(context);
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
