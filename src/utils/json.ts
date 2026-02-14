import type { GameCallbackQuery } from '~/game/types/game-messages.ts';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function parseJSON<T>(str: string, defaultValue: any): T {
  try {
    return JSON.parse(str) as T;
  } catch {
    console.error(`parse was fallen: ${str}`);
    return defaultValue;
  }
}

export function convertGameCallbackToJSON(game: GameCallbackQuery) {
  return JSON.stringify(game);
}

export function convertJSONToGameCallback(json: string) {
  return JSON.parse(json) as GameCallbackQuery;
}
