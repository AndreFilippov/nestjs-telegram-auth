export interface TelegramAuthModuleOptions {
  botToken: string;
}

export interface TelegramAuthModuleAsyncOptions {
  imports?: any[];
  useFactory: (...args: any[]) => Promise<TelegramAuthModuleOptions> | TelegramAuthModuleOptions;
  inject?: any[];
}
