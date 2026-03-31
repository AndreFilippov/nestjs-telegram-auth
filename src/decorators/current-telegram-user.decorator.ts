import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { TelegramUser } from '../interfaces';

export const CurrentTelegramUser = createParamDecorator(
  (data: keyof TelegramUser | undefined, ctx: ExecutionContext): TelegramUser | any => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.telegramUser;

    if (!user) {
      return null;
    }

    return data ? user[data] : user;
  },
);
