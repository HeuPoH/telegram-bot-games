import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { GameInstance } from '~/game/game-instance.ts';
import type { FactoryItemGame } from '~/game/games-factory.ts';
import type { Game } from '~/game/types/game-structure.ts';
import { AssetsLoader } from '~/utils/assets-loader.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function getChronosGameItem(): Promise<FactoryItemGame> {
  try {
    const loader = new AssetsLoader(
      path.join(__dirname, 'assets'),
      'game.json',
    );
    const gameInfo = JSON.parse(await loader.loadGameInfo()) as Game;
    return {
      id: gameInfo.id,
      label: gameInfo.name,
      description: gameInfo.description,
      instance: (req, gameHandlers) =>
        new GameInstance(req, loader, gameInfo, gameHandlers),
    };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (error: any) {
    throw new Error(error, { cause: error });
  }
}
