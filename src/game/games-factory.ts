import { getChronosGameItem } from '~/games/chronos/index.ts';
import { Factory, type FactoryItem } from '~/services/factory.ts';

import type { GameInstance } from './game-instance.ts';
import type { GameRequestor } from './game-requestor.ts';

export type GameHandlers = {
  onStageChanged(stageId: string): Promise<void>;
};

export type FactoryGames = Factory<FactoryItemGame>;
export type FactoryItemGame = FactoryItem & {
  description: string;
  instance: (requestor: GameRequestor, handlers: GameHandlers) => GameInstance;
};

let factory: FactoryGames | undefined;

export async function createGamesFactory() {
  if (!factory) {
    factory = new Factory();
    await registerGames(factory);
  }

  return factory;
}

export async function registerGames(factory: FactoryGames) {
  const chronos = await getChronosGameItem();
  factory.register(chronos.id, chronos);
}
