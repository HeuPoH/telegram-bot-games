/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Reply } from '~/telegram-api/bot-types/reply.ts';
import type { Update } from '~/telegram-api/bot-types/update.ts';
import {
  convertGameCallbackToJSON,
  convertJSONToGameCallback,
} from '~/utils/json.ts';

import type { GameState, IGameInstance } from './game-instance.ts';
import { GameRequestor } from './game-requestor.ts';
import type { GameSessionsStore } from './game-sessions.ts/game-sessions-store.ts';
import type {
  FactoryGames,
  FactoryItemGame,
  GameHandlers,
} from './games-factory.ts';
import type { GameCallbackQuery } from './types/game-messages.ts';

export type GameSession = {
  activeSession: boolean;
  game: GameState | undefined;
};

export class GamesManager {
  private sessions = new Map<number, IGameInstance>();

  constructor(
    private factory: FactoryGames,
    private gameSessionsStore: GameSessionsStore,
  ) {}

  getSession(chatId: number) {
    return this.sessions.get(chatId);
  }

  getStateForChat(chatId: number): GameSession {
    const session = this.sessions.get(chatId);
    return {
      activeSession: Boolean(session),
      game: session?.getStateForLog(),
    };
  }

  startGame(reply: Reply, chatId: number, gameId: string, stageId?: string) {
    if (this.sessions.has(chatId)) {
      reply.sendMessage({
        text: 'В этом чате уже запущена игра',
        chat_id: chatId,
      });
      console.warn(
        `Game already started for chat ${chatId}, ignoring start request`,
      );
      return;
    }

    const gameItem = this.factory.getRegistered(gameId);
    if (!gameItem) {
      reply.sendMessage({
        text: `Игра "${gameId}" не найдена`,
        chat_id: chatId,
      });
      console.error(`Game "${gameId}" not found for chat ${chatId}`);
      return;
    }

    const gameHandlers: GameHandlers = {
      onStageChanged: async stage => {
        await this.gameSessionsStore.set(chatId, gameId, stage);
      },
    };
    const game = gameItem.instance(
      new GameRequestor(chatId, reply),
      gameHandlers,
    );
    this.sessions.set(chatId, game);

    let completedSuccessfully = false;
    game
      .startGame(stageId)
      .then(() => {
        completedSuccessfully = true;
        reply.sendMessage({ text: 'Игра завершилась', chat_id: chatId });
      })
      .catch(error => {
        console.error(
          `Failed to start game ${gameId} for chat ${chatId}\n${error.message}`,
        );
        reply.sendMessage({
          text: `Не удалось запустить игру - "${gameId}"`,
          chat_id: chatId,
        });
      })
      .finally(() => {
        this.stopGame(chatId);
        if (!completedSuccessfully) {
          console.log(`Game ${gameId} stopped due to error or interruption`);
        }
      });
  }

  stopGame(chatId: number) {
    this.sessions.get(chatId)?.stopGame();
    this.sessions.delete(chatId);
    this.gameSessionsStore.delete(chatId);
  }

  getAllGames() {
    return this.factory.getAllRegistered();
  }

  async processGame(update: Update) {
    try {
      const chatId = update.message?.chat.id;
      if (!chatId) {
        console.info('Chat is not found - processGame');
        return;
      }

      const session = this.sessions.get(chatId);
      if (!session) {
        console.info('Session is not found - processGame');
        return;
      }

      await session.process(update);
    } catch (error: any) {
      console.error(`Process game was fallen ${error.message}`);
    }
  }

  async processGameCallback(update: Update, reply: Reply) {
    try {
      const callbackQuery = update.callback_query;
      if (!callbackQuery) {
        return;
      }

      const cbData = callbackQuery.data;
      if (!cbData) {
        return;
      }

      const chatId = update.callback_query.message?.chat.id;
      if (!chatId) {
        console.warn('Callback query without chat id, ignoring');
        return;
      }

      const data = convertJSONToGameCallback(cbData);
      if (!data.id || !data.action) {
        return;
      }

      const game = this.factory.getRegistered(data.id);
      if (!game) {
        console.info(`Game ${data.id} is not found - processGameCallback`);
        return;
      }

      const actionResult = this.executeAction(data.action, game)(reply, chatId);
      if (actionResult instanceof Promise) {
        await actionResult;
      }
    } catch (error: any) {
      console.error(`Game is not started: ${error}`);
    }
  }

  private executeAction(
    action: GameCallbackQuery['action'],
    game: FactoryItemGame,
  ) {
    return (reply: Reply, chatId: number) => {
      const { gameId, stage } = this.gameSessionsStore.get(chatId) ?? {};
      const initStage = gameId === game.id ? stage : undefined;
      switch (action) {
        case 'init': {
          const inlineKeyboard = [
            [
              {
                text: 'Начать',
                callback_data: convertGameCallbackToJSON({
                  id: game.id,
                  action: 'start',
                }),
              },
            ],
          ];

          if (initStage) {
            inlineKeyboard.push([
              {
                text: 'Продолжить',
                callback_data: convertGameCallbackToJSON({
                  id: game.id,
                  action: 'continue',
                }),
              },
            ]);
          }

          return reply.sendMessage({
            chat_id: chatId,
            text: game.description,
            parse_mode: 'HTML',
            reply_markup: {
              inline_keyboard: inlineKeyboard,
            },
          });
        }
        case 'start':
          return this.startGame(reply, chatId, game.id);
        case 'continue': {
          return this.startGame(reply, chatId, game.id, initStage);
        }
        case 'stop':
          return this.stopGame(chatId);
      }
    };
  }
}
