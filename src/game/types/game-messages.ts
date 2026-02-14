interface BaseGameMessage {
  id: string;
  author: string;
  delay?: number;
  media?: Audio[];
}

export type GameMessage = TextMessage | PuzzleMessage;

export type Media = Audio;

interface Audio {
  id: string;
  type: 'audio';
  path: string;
  caption?: string;
}

export interface TextMessage extends BaseGameMessage {
  type: 'message';
  text: string;
  parseMode?: 'HTML' | 'Markdown';
}

export interface PuzzleMessage extends BaseGameMessage {
  type: 'puzzle';
  question: string;
  answers: AnswerOption[];
  incorrectResponse?: TextMessage[];
  parseMode?: 'HTML' | 'Markdown';
}

interface AnswerOption {
  text: string;
  transition?: string;
  immediateResponse?: TextMessage[];
}

export type GameCallbackQuery = {
  id: string;
  action: 'start' | 'stop' | 'init' | 'continue';
};

export function isPuzzleMessage(
  message: GameMessage,
): message is PuzzleMessage {
  return message.type === 'puzzle';
}
