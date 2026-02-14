import type { ReplyMarkup } from "./reply-markup.ts";
import type { ReplyParameters } from "./reply-parameters.ts";

export type SendAudio = {
  chat_id: number | string;
  audio: string;
  caption?: string;
  reply_parameters?: ReplyParameters;
  reply_markup?: ReplyMarkup;
  title?: string;
  duration?: number;
};