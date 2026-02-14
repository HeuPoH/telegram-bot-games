import type { GamesManager } from '~/game/games-manager.ts';

import type { TelegramBot } from '../telegram-bot.ts';
import { games } from './games.ts';
import { status } from './status.ts';
import { stopGame } from './stop-game.ts';

export function registerCommands(bot: TelegramBot, gamesManager: GamesManager) {
  bot.onCommand('/games', (d, r) => games(d, r, gamesManager));
  bot.onCommand('/stop_game', (d, r) => stopGame(d, r, gamesManager));
  bot.onCommand('/status', (d, r) => status(d, r, gamesManager));
}
