import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { TelegramUser } from '../interfaces';
import { ErrorUtil } from '../utils/error.util';

/**
 * Базовый класс для Guard'ов, которые работают с пользователями Telegram
 * Предоставляет общую функциональность для извлечения и валидации пользователей
 */
@Injectable()
export abstract class BaseTelegramUserGuard implements CanActivate {
  abstract canActivate(context: ExecutionContext): Promise<boolean> | boolean;

  /**
   * Извлекает Telegram пользователя из request
   */
  protected getTelegramUser(request: any): TelegramUser | null {
    if (request && typeof request === 'object' && 'telegramUser' in request) {
      return request.telegramUser || null;
    }
    return null;
  }

  /**
   * Проверяет наличие Telegram пользователя в request
   */
  protected hasTelegramUser(request: any): boolean {
    return !!this.getTelegramUser(request);
  }

  /**
   * Безопасно извлекает request из ExecutionContext
   */
  protected getRequest(context: ExecutionContext): any {
    try {
      return context.switchToHttp().getRequest();
    } catch (error: unknown) {
      this.logError(error, 'getRequest');
      return null;
    }
  }

  /**
   * Логирует ошибку с контекстом Guard'а
   */
  protected logError(error: unknown, context: string): void {
    ErrorUtil.logError(error, context, this.constructor.name);
  }
}
