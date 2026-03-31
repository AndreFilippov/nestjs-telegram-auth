import { TelegramUser, TelegramWebhookUpdate } from '../interfaces';

/**
 * Утилиты для работы с пользователями Telegram
 */
export class TelegramUserUtil {
  /**
   * Извлекает пользователя из различных типов Telegram обновлений
   */
  static extractUserFromUpdate(update: TelegramWebhookUpdate): TelegramUser | null {
    // Обычные сообщения
    if (update.message?.from) {
      return update.message.from;
    }

    // Отредактированные сообщения
    if (update.edited_message?.from) {
      return update.edited_message.from;
    }

    // Сообщения в канале
    if (update.channel_post?.from) {
      return update.channel_post.from;
    }

    // Отредактированные сообщения в канале
    if (update.edited_channel_post?.from) {
      return update.edited_channel_post.from;
    }

    // Inline запросы
    if (update.inline_query?.from) {
      return update.inline_query.from;
    }

    // Chosen inline результат
    if (update.chosen_inline_result?.from) {
      return update.chosen_inline_result.from;
    }

    // Callback запросы
    if (update.callback_query?.from) {
      return update.callback_query.from;
    }

    // Shipping запросы
    if (update.shipping_query?.from) {
      return update.shipping_query.from;
    }

    // Pre-checkout запросы
    if (update.pre_checkout_query?.from) {
      return update.pre_checkout_query.from;
    }

    // Ответы на опросы
    if (update.poll_answer?.user) {
      return update.poll_answer.user;
    }

    // Обновления участников чата
    if (update.my_chat_member?.from) {
      return update.my_chat_member.from;
    }

    if (update.chat_member?.from) {
      return update.chat_member.from;
    }

    // Запросы на присоединение к чату
    if (update.chat_join_request?.from) {
      return update.chat_join_request.from;
    }

    return null;
  }

  /**
   * Проверяет, является ли пользователь ботом
   */
  static isBot(user: TelegramUser): boolean {
    return user.is_bot || false;
  }

  /**
   * Получает полное имя пользователя
   */
  static getFullName(user: TelegramUser): string {
    const parts = [user.first_name];
    if (user.last_name) {
      parts.push(user.last_name);
    }
    return parts.join(' ');
  }

  /**
   * Получает отображаемое имя пользователя (username или полное имя)
   */
  static getDisplayName(user: TelegramUser): string {
    return user.username ? `@${user.username}` : this.getFullName(user);
  }

  /**
   * Проверяет, является ли пользователь премиум
   */
  static isPremium(user: TelegramUser): boolean {
    return user.is_premium || false;
  }

  /**
   * Получает язык пользователя
   */
  static getLanguage(user: TelegramUser): string {
    return user.language_code || 'en';
  }
}
