import 'dotenv/config';

import { config } from 'dotenv';
import { createGamesFactory } from './game/games-factory.ts';
import { TelegramBot } from './telegram-api/telegram-bot.ts';
import { GamesManager } from './game/games-manager.ts';
import { registerCommands } from './telegram-api/commands/index.ts';
import { GameSessionsStore } from './game/game-sessions.ts/game-sessions-store.ts';

config({ path: '.env.development' });

(async () => {
  const telegramBotApi = process.env.TELEGRAM_BOT_API;
  if (!telegramBotApi) {
    console.log('Telegram token is not found');
    return;
  }

  const gameSessions = new GameSessionsStore();
  await gameSessions.load();
  const factory = await createGamesFactory();
  const gamesManager = new GamesManager(factory, gameSessions);

  const bot = await TelegramBot.create(telegramBotApi, [
    'message',
    'inline_query',
    'callback_query'
  ]);

  registerCommands(bot, gamesManager);

  bot.onMessage((update, reply) => gamesManager.processGameCallback(update, reply));
  bot.onMention((update, reply) => gamesManager.processGame(update, reply));
  bot.start();
})();
