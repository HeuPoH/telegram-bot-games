import type { GamesManager } from '~/game/games-manager.ts';
import { convertGameCallbackToJSON } from '~/utils/json.ts';

import type { InlineKeyboardButton } from '../bot-types/inline-keyboard-button.ts';
import type { Reply } from '../bot-types/reply.ts';
import type { Update } from '../bot-types/update.ts';

export function games(
  update: Update,
  reply: Reply,
  gamesManager: GamesManager,
) {
  const message = update.message;
  if (!message) {
    return;
  }

  const chatId = message.chat.id;
  const games = gamesManager.getAllGames();
  const gameButtons: InlineKeyboardButton[][] = [
    games.map(game => {
      return {
        text: game.label,
        callback_data: convertGameCallbackToJSON({
          id: game.id,
          action: 'init',
        }),
      };
    }),
  ];

  reply
    .sendMessage({
      chat_id: chatId,
      text: 'Список игр',
      reply_markup: {
        inline_keyboard: gameButtons,
      },
    })
    .catch(() => {});
}
