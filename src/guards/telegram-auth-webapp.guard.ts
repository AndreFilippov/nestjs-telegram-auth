import {
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { Request } from 'express';
import * as crypto from 'crypto';
import { TelegramInitData, TelegramUser, TelegramAuthRequest } from '../interfaces';

export class TelegramAuthWebAppGuard implements CanActivate {
  private readonly botToken: string;

  constructor(botToken?: string) {
    this.botToken = botToken || process.env.TELEGRAM_BOT_TOKEN || '';
    if (!this.botToken) {
      throw new Error('Telegram bot token is required. Set TELEGRAM_BOT_TOKEN environment variable or pass it to the guard constructor.');
    }
  }

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<TelegramAuthRequest>();
    const initData = request.headers['x-telegram-init-data'] as string;

    if (!initData) {
      throw new UnauthorizedException('Telegram init data is missing');
    }

    try {
      const decodedData = this.parseInitData(initData);
      const isValid = this.validateInitData(initData, decodedData);

      if (!isValid) {
        throw new UnauthorizedException('Invalid Telegram init data');
      }

      // Добавляем данные в request
      request.telegramInitData = decodedData;
      request.telegramUser = decodedData.user;

      return true;
    } catch (error) {
      if (error instanceof UnauthorizedException || error instanceof BadRequestException) {
        throw error;
      }
      throw new UnauthorizedException('Failed to validate Telegram init data');
    }
  }

  private parseInitData(initData: string): TelegramInitData {
    const params = new URLSearchParams(initData);
    const result: Partial<TelegramInitData> = {};

    for (const [key, value] of params.entries()) {
      switch (key) {
        case 'user':
          result.user = JSON.parse(decodeURIComponent(value));
          break;
        case 'chat_instance':
          result.chat_instance = value;
          break;
        case 'chat_type':
          result.chat_type = value;
          break;
        case 'auth_date':
          result.auth_date = parseInt(value, 10);
          break;
        case 'signature':
          result.signature = value;
          break;
        case 'hash':
          result.hash = value;
          break;
      }
    }

    if (!result.user || !result.auth_date || !result.hash) {
      throw new BadRequestException('Invalid init data format');
    }

    return result as TelegramInitData;
  }

  private validateInitData(initData: string, decodedData: TelegramInitData): boolean {
    // Проверяем время жизни данных (24 часа)
    const currentTime = Math.floor(Date.now() / 1000);
    const maxAge = 24 * 60 * 60; // 24 часа в секундах

    if (currentTime - decodedData.auth_date > maxAge) {
      throw new UnauthorizedException('Init data is too old');
    }

    // Проверяем подпись
    return this.validateSignature(initData, decodedData.hash);
  }

  private validateSignature(initData: string, hash: string): boolean {
    const params = new URLSearchParams(initData);
    const secretKey = crypto
      .createHmac('sha256', 'WebAppData')
      .update(this.botToken)
      .digest();

    // Сортируем параметры и создаем строку для проверки
    const dataCheckString = Array.from(params.entries())
      .filter(([key]) => key !== 'hash')
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, value]) => `${key}=${value}`)
      .join('\n');

    const calculatedHash = crypto
      .createHmac('sha256', secretKey)
      .update(dataCheckString)
      .digest('hex');

    return calculatedHash === hash;
  }
}
