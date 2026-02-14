/* eslint-disable @typescript-eslint/no-explicit-any */
import type { MessageEntity } from '~/telegram-api/bot-types/message-entity.ts';
import type { Update } from '~/telegram-api/bot-types/update.ts';
import { delay } from '~/utils/delay.ts';

import type { GameRequestor } from './game-requestor.ts';
import {
  isPuzzleMessage,
  type PuzzleMessage,
  type TextMessage,
} from './types/game-messages.ts';
import type { GameStage } from './types/game-structure.ts';

export type StageState = {
  id: string;
  name: string;
  puzzle?: string;
  abortController?: boolean;
};

export class StageInstance {
  private abortController?: AbortController;
  private pendingPuzzle?: {
    reject: (error: any) => void;
    resolve: (v: string | undefined) => void;
    data: PuzzleMessage;
  };

  constructor(
    private stage: GameStage,
    private api: GameRequestor,
  ) {}

  async run(): Promise<string | undefined> {
    try {
      this.interrupt();
      this.abortController = new AbortController();

      for (let i = 0; i < this.stage.messages.length; i++) {
        if (this.abortController?.signal.aborted) {
          throw new Error('Game was aborted');
        }

        const message = this.stage.messages[i]!;

        if (message.delay) {
          await delay(message.delay, this.abortController?.signal);
        }

        if (isPuzzleMessage(message)) {
          const { question, author, parseMode } = message;
          await this.sendMessage(makeTextMessage(author, question), parseMode);

          const transition = await new Promise<string | undefined>(
            (res, rej) => {
              if (this.abortController?.signal.aborted) {
                res(undefined);
                return;
              }

              this.pendingPuzzle = { resolve: res, reject: rej, data: message };
              this.abortController?.signal.addEventListener(
                'abort',
                () => res(undefined),
                { once: true },
              );
            },
          );

          if (transition) {
            return transition;
          }
        } else {
          const { author, text, parseMode } = message;
          await this.sendMessage(makeTextMessage(author, text), parseMode);
        }

        if (i === this.stage.messages.length - 1) {
          return this.stage.transition;
        }
      }
    } catch (error: any) {
      this.interrupt();
      throw new Error(`Stage "${this.stage.id}" was fallen\n${error.message}`, {
        cause: error,
      });
    } finally {
      this.interrupt();
    }
  }

  interrupt() {
    this.abortController?.abort();
    this.abortController = undefined;
    this.pendingPuzzle = undefined;
  }

  getStaterForLog(): StageState {
    return {
      id: this.stage.id,
      name: this.stage.name,
      puzzle: this.pendingPuzzle?.data.question,
      abortController: !this.abortController?.signal.aborted,
    };
  }

  async processMessage(update: Update): Promise<void> {
    if (this.pendingPuzzle) {
      await this.processPuzzle(update);
    }
  }

  private async processPuzzle(update: Update) {
    if (!update.message) {
      return;
    }

    const text = update.message.text;
    if (!text) {
      return;
    }

    const { data, resolve, reject } = this.pendingPuzzle!;
    try {
      const answerText = removeAllEntities(
        text.toLowerCase(),
        update.message.entities ?? [],
      ).trim();
      const currentAnswerIdx = data.answers.findIndex(
        a => a.text.toLowerCase() === answerText,
      );
      const answer = data.answers[currentAnswerIdx];

      if (currentAnswerIdx !== -1) {
        this.pendingPuzzle = undefined;
        await this.sendBatchOfMessages(answer?.immediateResponse ?? []);
        resolve(answer?.transition);
      } else {
        await this.sendBatchOfMessages(data.incorrectResponse ?? []);
      }
    } catch (error) {
      reject(error);
    }
  }

  private async sendBatchOfMessages(messages: TextMessage[]) {
    for (const message of messages) {
      if (message.delay) {
        await delay(message.delay, this.abortController?.signal);
      }

      await this.sendMessage(
        makeTextMessage(message.author, message.text),
        message.parseMode,
      );
    }
  }

  private sendMessage(text: string, parseMode?: TextMessage['parseMode']) {
    return this.api.sendMessage({ text, parse_mode: parseMode });
  }
}

function makeTextMessage(author: string, text: string) {
  return `${author}\n\n${text}`;
}

function removeAllEntities(text: string, entities: MessageEntity[]): string {
  const sorted = [...entities].sort((a, b) => b.offset - a.offset);

  let result = text;
  for (const entity of sorted) {
    result =
      result.slice(0, entity.offset) +
      result.slice(entity.offset + entity.length);
  }

  return result;
}
