/**
 * Утилиты для безопасной обработки ошибок
 */
export class ErrorUtil {
  /**
   * Безопасно извлекает сообщение об ошибке
   */
  static getErrorMessage(error: unknown): string {
    if (error instanceof Error) {
      return error.message;
    }
    
    if (typeof error === 'string') {
      return error;
    }
    
    if (error && typeof error === 'object' && 'message' in error) {
      const message = (error as { message: unknown }).message;
      if (typeof message === 'string') {
        return message;
      }
    }
    
    return 'Unknown error';
  }

  /**
   * Безопасно логирует ошибку
   */
  static logError(error: unknown, context: string, guardName?: string): void {
    const prefix = guardName ? `${guardName} error in ${context}:` : `Error in ${context}:`;
    const message = this.getErrorMessage(error);
    
    console.error(prefix, message);
    
    // Дополнительная информация для отладки
    if (process.env.NODE_ENV === 'development' && error instanceof Error) {
      console.error('Stack trace:', error.stack);
    }
  }

  /**
   * Проверяет, является ли значение ошибкой
   */
  static isError(value: unknown): value is Error {
    return value instanceof Error;
  }

  /**
   * Безопасно преобразует значение в строку
   */
  static safeStringify(value: unknown): string {
    try {
      if (typeof value === 'string') {
        return value;
      }
      
      if (value === null || value === undefined) {
        return String(value);
      }
      
      if (typeof value === 'object') {
        return JSON.stringify(value);
      }
      
      return String(value);
    } catch {
      return '[Object]';
    }
  }
}
