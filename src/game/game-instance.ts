/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Update } from '~/telegram-api/bot-types/update.ts';
import type { AssetsLoader } from '~/utils/assets-loader.ts';
import { parseJSON } from '~/utils/json.ts';

import type { GameRequestor } from './game-requestor.ts';
import type { GameHandlers } from './games-factory.ts';
import { StageInstance, type StageState } from './stage-instance.ts';
import type {
  Game,
  GameInfo,
  GameStage,
  GameStatus,
} from './types/game-structure.ts';

export type GameState = {
  game: {
    id: string;
    status: GameStatus;
    name: string;
  };
  stage: StageState | undefined;
};

export interface IGameInstance {
  startGame(): Promise<void>;
  stopGame(): void;
  process(message: Update): Promise<void>;
  getGameInfo(): GameInfo;
  getStateForLog(): GameState;
  getCurrentStage(): StageInstance | undefined;
  getGameStatus(): GameStatus;
}

export class GameInstance implements IGameInstance {
  private stages = new Map<string, StageInstance>();
  private currentStage: StageInstance | undefined;
  private status: GameStatus = 'idle';

  constructor(
    private api: GameRequestor,
    private assetsLoader: AssetsLoader,
    private gameInfo: Game,
    private gameHandlers: GameHandlers,
  ) {}

  getCurrentStage() {
    return this.currentStage;
  }

  async process(message: Update): Promise<void> {
    if (!this.currentStage) {
      console.debug('No active stage, ignoring message');
      return;
    }
    await this.currentStage.processMessage(message);
  }

  async startGame(stageId?: string) {
    if (this.status === 'processing') {
      this.api.sendMessage({ text: 'Игра уже запущена' });
      console.warn('Game already running');
      return;
    }

    try {
      this.status = 'processing';
      await this.loadAssets();

      const firstStageFromGame = this.stages.get(this.gameInfo.initialPhaseId);
      const savedGameStage = stageId ? this.stages.get(stageId) : undefined;

      if (stageId && !savedGameStage) {
        await this.api.sendMessage({
          text: `Сохраненная фаза с ID "${stageId}" не найдена в игре. Начинаем с начала.`,
        });
        console.warn(
          `Saved stage with ID "${stageId}" not found. Starting from initial stage.`,
        );
      }

      const firstStage = savedGameStage ?? firstStageFromGame;
      if (!firstStage) {
        this.api.sendMessage({
          text: 'Ошибка запуска игры. Не найдена первая сцена',
        });
        console.error('Could not find the initial stage');
        this.stopGame('error');
        return;
      }

      await this.runStages(firstStage);
      this.stopGame('idle');
    } catch (error: any) {
      this.status = 'error';
      throw new Error(`Game was crushed\n${error.message}`, { cause: error });
    }
  }

  stopGame(status: GameStatus = 'idle') {
    this.status = status;
    this.currentStage?.interrupt();
    this.currentStage = undefined;
  }

  getGameInfo() {
    return this.gameInfo;
  }

  getGameStatus() {
    return this.status;
  }

  getStateForLog() {
    return {
      game: {
        id: this.gameInfo.id,
        status: this.status,
        name: this.gameInfo.name,
      },
      stage: this.currentStage?.getStaterForLog(),
    };
  }

  private loadAssets() {
    const promises: Promise<void>[] = [];
    for (const file of this.gameInfo.stages) {
      const promise = this.assetsLoader.loadFile(file.file).then(value => {
        const data = parseJSON<GameStage>(value, {});
        if (!data.id) {
          throw new Error(`Invalid GameStage in file ${file.file}: missing id`);
        }
        this.stages.set(data.id, new StageInstance(data, this.api));
      });

      promises.push(promise);
    }

    return Promise.all(promises);
  }

  private async runStages(stage: StageInstance) {
    this.currentStage = stage;
    while (this.status === 'processing' && this.currentStage) {
      const nextStageId = await this.currentStage.run();
      if (nextStageId) {
        await this.gameHandlers.onStageChanged(nextStageId);
        this.currentStage = this.stages.get(nextStageId);
      } else {
        this.stopGame();
        break;
      }
    }
  }
}
