import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { Mutex } from 'async-mutex';
import fs from 'fs/promises';

import { atomicWriteFile } from '~/utils/file-service.ts';
import { parseJSON } from '~/utils/json.ts';

export type GameSession = { gameId: string; stage: string };
export type GameSessions = Record<number, GameSession>;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const FILE_SESSION_NAME = 'game-sessions.json';
const FILE_SESSION_PATH = path.join(__dirname, FILE_SESSION_NAME);

export class GameSessionsStore {
  private mutex = new Mutex();
  // chat id -> game stage id
  private sessions: GameSessions = {};

  get(chatId: number) {
    return this.sessions[chatId];
  }

  async set(chatId: number, gameId: string, stage: string) {
    await this.mutex.runExclusive(async () => {
      const sessions = { ...this.sessions };
      sessions[chatId] = { gameId, stage };
      await this.save(sessions);
    });
  }

  async delete(chatId: number) {
    await this.mutex.runExclusive(async () => {
      const sessions = { ...this.sessions };
      delete sessions[chatId];
      await this.save(sessions);
    });
  }

  async load() {
    try {
      const file = await fs.readFile(FILE_SESSION_PATH, 'utf8');
      const sessions = parseJSON(file, {}) as GameSessions;
      for (const chatIdStr of Object.keys(sessions)) {
        const idAsNumber = Number(chatIdStr);
        if (isNaN(idAsNumber)) {
          continue;
        }
        this.sessions[idAsNumber] = sessions[idAsNumber]!;
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      console.error('Ошибка загрузки сессий:', error);
      this.sessions = {};
    }
  }

  private async save(sessions: GameSessions) {
    await atomicWriteFile(FILE_SESSION_PATH, JSON.stringify(sessions));
    this.sessions = sessions;
  }
}
