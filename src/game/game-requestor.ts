import type { ChatMember } from '~/telegram-api/bot-types/chat-member.ts';
import type { DeleteMessage } from '~/telegram-api/bot-types/delete-message.ts';
import type { Reply } from '~/telegram-api/bot-types/reply.ts';
import type { SuccessResponse } from '~/telegram-api/bot-types/response.ts';
import type { SendAnimation } from '~/telegram-api/bot-types/send-animation.ts';
import type { SendAudio } from '~/telegram-api/bot-types/send-audio.ts';
import type { SendMessage } from '~/telegram-api/bot-types/send-message.ts';
import type { SendPhoto } from '~/telegram-api/bot-types/send-photo.ts';
import type { SendPoll } from '~/telegram-api/bot-types/send-poll.ts';
import type { SendSticker } from '~/telegram-api/bot-types/send-sticker.ts';
import type { StopPoll } from '~/telegram-api/bot-types/stop-poll.ts';
import type { User } from '~/telegram-api/bot-types/user.ts';

export class GameRequestor {
  constructor(
    private chatId: number,
    private telegramApi: Reply,
  ) {}

  sendMessage(data: Omit<SendMessage, 'chat_id'>): Promise<SuccessResponse> {
    return this.telegramApi.sendMessage({ ...data, chat_id: this.chatId });
  }

  sendAudio(data: Omit<SendAudio, 'chat_id'>) {
    return this.telegramApi.sendAudio({ ...data, chat_id: this.chatId });
  }

  sendPoll(data: Omit<SendPoll, 'chat_id'>): Promise<SuccessResponse> {
    return this.telegramApi.sendPoll({ ...data, chat_id: this.chatId });
  }

  stopPoll(data: Omit<StopPoll, 'chat_id'>): Promise<SuccessResponse> {
    return this.telegramApi.stopPoll({ ...data, chat_id: this.chatId });
  }

  deleteMessage(
    data: Omit<DeleteMessage, 'chat_id'>,
  ): Promise<SuccessResponse> {
    return this.telegramApi.deleteMessage({ ...data, chat_id: this.chatId });
  }

  getChatMember(data: Omit<ChatMember, 'chat_id'>): Promise<SuccessResponse> {
    return this.telegramApi.getChatMember({ ...data, chat_id: this.chatId });
  }

  sendAnimation(
    data: Omit<SendAnimation, 'chat_id'>,
  ): Promise<SuccessResponse> {
    return this.telegramApi.sendAnimation({ ...data, chat_id: this.chatId });
  }

  sendSticker(data: Omit<SendSticker, 'chat_id'>): Promise<SuccessResponse> {
    return this.telegramApi.sendSticker({ ...data, chat_id: this.chatId });
  }

  sendPhoto(data: Omit<SendPhoto, 'chat_id'>): Promise<SuccessResponse> {
    return this.telegramApi.sendPhoto({ ...data, chat_id: this.chatId });
  }

  getMe(): Promise<User> {
    return this.telegramApi.getMe();
  }
}
