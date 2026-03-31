import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { TelegramAuthBotGuard } from '../guards/telegram-auth-bot.guard';
import { TelegramWebhookRequest, TelegramUser, TelegramWebhookUpdate } from '../interfaces';

@Controller('telegram')
@UseGuards(TelegramAuthBotGuard)
export class TelegramBotController {
  
  @Post('webhook')
  handleWebhook(@Body() update: TelegramWebhookUpdate, request: TelegramWebhookRequest) {
    const user = request.telegramUser;
    const fullUpdate = request.telegramUpdate;
    
    // Обработка различных типов сообщений
    if (update.message) {
      return this.handleMessage(update.message, user);
    }
    
    if (update.callback_query) {
      return this.handleCallbackQuery(update.callback_query, user);
    }
    
    if (update.inline_query) {
      return this.handleInlineQuery(update.inline_query, user);
    }
    
    // Обработка других типов обновлений
    return { status: 'ok', update_id: update.update_id };
  }
  
  private handleMessage(message: any, user: TelegramUser) {
    // Обработка текстовых сообщений
    if (message.text) {
      return {
        type: 'text',
        user: user,
        text: message.text,
        message_id: message.message_id
      };
    }
    
    // Обработка аудио сообщений
    if (message.audio) {
      return {
        type: 'audio',
        user: user,
        audio: message.audio,
        message_id: message.message_id
      };
    }
    
    // Обработка геолокации
    if (message.location) {
      return {
        type: 'location',
        user: user,
        location: message.location,
        message_id: message.message_id
      };
    }
    
    // Обработка live location
    if (message.location && message.location.live_period) {
      return {
        type: 'live_location',
        user: user,
        location: message.location,
        message_id: message.message_id
      };
    }
    
    // Обработка отредактированных сообщений
    if (message.edit_date) {
      return {
        type: 'edited_message',
        user: user,
        text: message.text,
        message_id: message.message_id,
        edit_date: message.edit_date
      };
    }
    
    return {
      type: 'other',
      user: user,
      message_id: message.message_id
    };
  }
  
  private handleCallbackQuery(callbackQuery: any, user: TelegramUser) {
    return {
      type: 'callback_query',
      user: user,
      data: callbackQuery.data,
      message_id: callbackQuery.message?.message_id
    };
  }
  
  private handleInlineQuery(inlineQuery: any, user: TelegramUser) {
    return {
      type: 'inline_query',
      user: user,
      query: inlineQuery.query,
      query_id: inlineQuery.id
    };
  }
}

// Пример контроллера с отдельными обработчиками для разных типов сообщений
@Controller('telegram/messages')
@UseGuards(TelegramAuthBotGuard)
export class TelegramMessagesController {
  
  @Post('text')
  handleTextMessage(@Body() update: TelegramWebhookUpdate, request: TelegramWebhookRequest) {
    const user = request.telegramUser;
    const message = update.message;
    
    if (!message?.text) {
      return { error: 'Not a text message' };
    }
    
    return {
      user: user,
      text: message.text,
      chat_id: message.chat.id,
      message_id: message.message_id
    };
  }
  
  @Post('audio')
  handleAudioMessage(@Body() update: TelegramWebhookUpdate, request: TelegramWebhookRequest) {
    const user = request.telegramUser;
    const message = update.message;
    
    if (!message?.audio) {
      return { error: 'Not an audio message' };
    }
    
    return {
      user: user,
      audio: message.audio,
      chat_id: message.chat.id,
      message_id: message.message_id
    };
  }
  
  @Post('location')
  handleLocationMessage(@Body() update: TelegramWebhookUpdate, request: TelegramWebhookRequest) {
    const user = request.telegramUser;
    const message = update.message;
    
    if (!message?.location) {
      return { error: 'Not a location message' };
    }
    
    return {
      user: user,
      location: message.location,
      chat_id: message.chat.id,
      message_id: message.message_id,
      is_live: !!message.location.live_period
    };
  }
  
  @Post('edited')
  handleEditedMessage(@Body() update: TelegramWebhookUpdate, request: TelegramWebhookRequest) {
    const user = request.telegramUser;
    const message = update.edited_message;
    
    if (!message) {
      return { error: 'Not an edited message' };
    }
    
    return {
      user: user,
      text: message.text,
      chat_id: message.chat.id,
      message_id: message.message_id,
      edit_date: message.edit_date
    };
  }
}
