import type { GamesManager } from '~/game/games-manager.ts';

import type { Reply } from '../bot-types/reply.ts';
import type { Update } from '../bot-types/update.ts';

export function stopGame(
  update: Update,
  reply: Reply,
  gamesManager: GamesManager,
) {
  const message = update.message;
  if (!message) {
    return;
  }

  const chatId = message.chat.id;
  gamesManager.stopGame(chatId);

  reply
    .sendMessage({
      chat_id: chatId,
      text: 'Игра остановлена',
    })
    .catch(() => {});
}
