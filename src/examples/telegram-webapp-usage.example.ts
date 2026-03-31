import { Controller, Get, UseGuards } from '@nestjs/common';
import { TelegramAuthWebAppGuard } from '../guards/telegram-auth-webapp.guard';
import { TelegramAuthRequest, TelegramUser, TelegramInitData } from '../interfaces';

@Controller('webapp')
@UseGuards(TelegramAuthWebAppGuard)
export class TelegramWebAppController {
  
  @Get('profile')
  getProfile(request: TelegramAuthRequest) {
    const user = request.telegramUser;
    const initData = request.telegramInitData;
    
    return {
      user: user,
      initData: initData
    };
  }
  
  @Get('user')
  getUser(request: TelegramAuthRequest) {
    return request.telegramUser;
  }
  
  @Get('chat-info')
  getChatInfo(request: TelegramAuthRequest) {
    const initData = request.telegramInitData;
    
    return {
      chat_instance: initData?.chat_instance,
      chat_type: initData?.chat_type,
      auth_date: initData?.auth_date
    };
  }
}

// Пример контроллера с использованием декоратора для получения пользователя
import { CurrentTelegramUser } from '../decorators/current-telegram-user.decorator';

@Controller('webapp/decorator')
@UseGuards(TelegramAuthWebAppGuard)
export class TelegramWebAppDecoratorController {
  
  @Get('profile')
  getProfile(@CurrentTelegramUser() user: TelegramUser) {
    return {
      id: user.id,
      first_name: user.first_name,
      last_name: user.last_name,
      username: user.username,
      language_code: user.language_code,
      is_premium: user.is_premium
    };
  }
  
  @Get('premium-status')
  getPremiumStatus(@CurrentTelegramUser() user: TelegramUser) {
    return {
      is_premium: user.is_premium || false,
      user_id: user.id
    };
  }
}
