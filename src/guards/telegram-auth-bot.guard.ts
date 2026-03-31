import {
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { Request } from 'express';
import * as crypto from 'crypto';
import { 
  TelegramWebhookUpdate, 
  TelegramUser, 
  TelegramWebhookRequest,
  TelegramMessage,
  TelegramInlineQuery,
  TelegramChosenInlineResult,
  TelegramCallbackQuery,
  TelegramShippingQuery,
  TelegramPreCheckoutQuery,
  TelegramPollAnswer,
  TelegramChatMemberUpdated,
  TelegramChatJoinRequest
} from '../interfaces';

export class TelegramAuthBotGuard implements CanActivate {
  private readonly botToken: string;

  constructor(botToken?: string) {
    this.botToken = botToken || process.env.TELEGRAM_BOT_TOKEN || '';
    if (!this.botToken) {
      throw new Error('Telegram bot token is required. Set TELEGRAM_BOT_TOKEN environment variable or pass it to the guard constructor.');
    }
  }

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<TelegramWebhookRequest>();
    
    // Проверяем, что это webhook запрос от Telegram
    if (!this.isTelegramWebhook(request)) {
      throw new UnauthorizedException('Request is not a valid Telegram webhook');
    }

    try {
      const update = request.body as TelegramWebhookUpdate;
      
      if (!update || !update.update_id) {
        throw new BadRequestException('Invalid webhook update format');
      }

      // Извлекаем пользователя из различных типов обновлений
      const user = this.extractUserFromUpdate(update);
      
      if (!user) {
        throw new UnauthorizedException('No user found in webhook update');
      }

      // Проверяем подпись webhook (если настроена)
      if (request.headers['x-telegram-bot-api-secret-token']) {
        const secretToken = request.headers['x-telegram-bot-api-secret-token'] as string;
        if (!this.validateWebhookSecret(request, secretToken)) {
          throw new UnauthorizedException('Invalid webhook secret token');
        }
      }

      // Добавляем данные в request
      request.telegramUser = user;
      request.telegramUpdate = update;

      return true;
    } catch (error) {
      if (error instanceof UnauthorizedException || error instanceof BadRequestException) {
        throw error;
      }
      throw new UnauthorizedException('Failed to process Telegram webhook');
    }
  }

  private isTelegramWebhook(request: Request): boolean {
    // Проверяем, что это POST запрос с JSON телом
    if (request.method !== 'POST') {
      return false;
    }

    // Проверяем Content-Type
    const contentType = request.headers['content-type'];
    if (!contentType || !contentType.includes('application/json')) {
      return false;
    }

    // Проверяем наличие тела запроса
    if (!request.body) {
      return false;
    }

    return true;
  }

  private extractUserFromUpdate(update: TelegramWebhookUpdate): TelegramUser | null {
    // Извлекаем пользователя из различных типов обновлений
    
    // 1. Обычные сообщения
    if (update.message) {
      return this.extractUserFromMessage(update.message);
    }

    // 2. Отредактированные сообщения
    if (update.edited_message) {
      return this.extractUserFromMessage(update.edited_message);
    }

    // 3. Сообщения в канале
    if (update.channel_post) {
      return this.extractUserFromMessage(update.channel_post);
    }

    // 4. Отредактированные сообщения в канале
    if (update.edited_channel_post) {
      return this.extractUserFromMessage(update.edited_channel_post);
    }

    // 5. Inline запросы
    if (update.inline_query) {
      return update.inline_query.from;
    }

    // 6. Chosen inline результат
    if (update.chosen_inline_result) {
      return update.chosen_inline_result.from;
    }

    // 7. Callback запросы
    if (update.callback_query) {
      return update.callback_query.from;
    }

    // 8. Shipping запросы
    if (update.shipping_query) {
      return update.shipping_query.from;
    }

    // 9. Pre-checkout запросы
    if (update.pre_checkout_query) {
      return update.pre_checkout_query.from;
    }

    // 10. Ответы на опросы
    if (update.poll_answer) {
      return update.poll_answer.user;
    }

    // 11. Обновления участников чата
    if (update.my_chat_member) {
      return update.my_chat_member.from;
    }

    if (update.chat_member) {
      return update.chat_member.from;
    }

    // 12. Запросы на присоединение к чату
    if (update.chat_join_request) {
      return update.chat_join_request.from;
    }

    return null;
  }

  private extractUserFromMessage(message: TelegramMessage): TelegramUser | null {
    // Возвращаем пользователя из сообщения
    return message.from || null;
  }

  private validateWebhookSecret(request: Request, secretToken: string): boolean {
    // Проверяем секретный токен webhook
    // В реальном приложении вы должны сравнить с настроенным секретом
    const expectedSecret = process.env.TELEGRAM_WEBHOOK_SECRET;
    
    if (!expectedSecret) {
      // Если секрет не настроен, пропускаем проверку
      return true;
    }

    return secretToken === expectedSecret;
  }
}
