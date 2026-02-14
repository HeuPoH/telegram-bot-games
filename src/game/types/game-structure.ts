import type { GameMessage } from './game-messages.ts';

export type GameStage = {
  id: string;
  name: string;
  messages: GameMessage[];
  transition?: string;
};

export type GameInfo = {
  name: string;
  description: string;
  initialPhaseId: string;
  stages: { id: string; file: string }[];
};

export type Game = {
  id: string;
} & GameInfo;

export type GameStatus = 'idle' | 'processing' | 'finished' | 'error';
