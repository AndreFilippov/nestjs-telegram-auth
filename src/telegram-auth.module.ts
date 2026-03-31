import { Module, DynamicModule, Global } from '@nestjs/common';
import { TelegramAuthWebAppGuard, TelegramAuthBotGuard } from './guards';
import { TelegramAuthModuleOptions, TelegramAuthModuleAsyncOptions } from './interfaces/telegram-auth-module-options.interface';

// Токены для инжекции Guard'ов
export const TELEGRAM_AUTH_WEBAPP_GUARD = 'TELEGRAM_AUTH_WEBAPP_GUARD';
export const TELEGRAM_AUTH_BOT_GUARD = 'TELEGRAM_AUTH_BOT_GUARD';

@Global()
@Module({})
export class TelegramAuthModule {
  static forRoot(options: TelegramAuthModuleOptions): DynamicModule {
    return {
      module: TelegramAuthModule,
      providers: [
        {
          provide: 'TELEGRAM_AUTH_OPTIONS',
          useValue: options,
        },
        {
          provide: TelegramAuthWebAppGuard,
          useFactory: (moduleOptions: TelegramAuthModuleOptions) => {
            return new TelegramAuthWebAppGuard(moduleOptions.botToken);
          },
          inject: ['TELEGRAM_AUTH_OPTIONS'],
        },
        {
          provide: TELEGRAM_AUTH_WEBAPP_GUARD,
          useExisting: TelegramAuthWebAppGuard,
        },
        {
          provide: TelegramAuthBotGuard,
          useFactory: (moduleOptions: TelegramAuthModuleOptions) => {
            return new TelegramAuthBotGuard(moduleOptions.botToken);
          },
          inject: ['TELEGRAM_AUTH_OPTIONS'],
        },
        {
          provide: TELEGRAM_AUTH_BOT_GUARD,
          useExisting: TelegramAuthBotGuard,
        },
      ],
      exports: [TelegramAuthWebAppGuard, TelegramAuthBotGuard, TELEGRAM_AUTH_WEBAPP_GUARD, TELEGRAM_AUTH_BOT_GUARD],
    };
  }

  static forRootAsync(options: TelegramAuthModuleAsyncOptions): DynamicModule {
    return {
      module: TelegramAuthModule,
      imports: options.imports || [],
      providers: [
        {
          provide: 'TELEGRAM_AUTH_OPTIONS',
          useFactory: options.useFactory,
          inject: options.inject || [],
        },
        {
          provide: TelegramAuthWebAppGuard,
          useFactory: (moduleOptions: TelegramAuthModuleOptions) => {
            return new TelegramAuthWebAppGuard(moduleOptions.botToken);
          },
          inject: ['TELEGRAM_AUTH_OPTIONS'],
        },
        {
          provide: TELEGRAM_AUTH_WEBAPP_GUARD,
          useExisting: TelegramAuthWebAppGuard,
        },
        {
          provide: TelegramAuthBotGuard,
          useFactory: (moduleOptions: TelegramAuthModuleOptions) => {
            return new TelegramAuthBotGuard(moduleOptions.botToken);
          },
          inject: ['TELEGRAM_AUTH_OPTIONS'],
        },
        {
          provide: TELEGRAM_AUTH_BOT_GUARD,
          useExisting: TelegramAuthBotGuard,
        },
      ],
      exports: [TelegramAuthWebAppGuard, TelegramAuthBotGuard, TELEGRAM_AUTH_WEBAPP_GUARD, TELEGRAM_AUTH_BOT_GUARD],
    };
  }
}
