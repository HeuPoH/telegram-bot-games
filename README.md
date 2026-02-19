# Telegram Game Bot Platform

Платформа для запуска интерактивных текстовых квестов (игр) в Telegram. Поддерживает множество игр, каждая из которых описывается JSON‑файлами. В одном чате может быть активна только одна игра.

## Возможности
- Список доступных игр (`/games`) с кнопками «Начать» / «Продолжить».
- Остановка игры (`/stop`) и просмотр статуса (`/status`).
- Поэтапный сюжет: сообщения с задержками, загадки (puzzle) с вариантами ответов.
- Реакция на правильные/неправильные ответы (immediateResponse / incorrectResponse).
- Переходы на другие стадии игры `transition`.
- Сохранение прогресса: при повторном входе предлагается продолжить.
- Загрузка ассетов (JSON, аудио) из отдельной папки для каждой игры.
- Гибкая регистрация игр через фабрику.

## Команды бота
- `/games` – показать список игр (инлайн‑кнопки).
- `/stop` – остановить текущую игру в чате.
- `/status` – показать состояние текущей игры.

## Установка и запуск

1. Установите Node.js 18+ и npm/yarn.
2. Получите токен бота у [@BotFather](https://t.me/botfather).
3. Создайте файлы `.env.development` и `.env.production` с переменной:
TELEGRAM_BOT_API=ваш_токен

## Как добавить игру

1. Создайте папку игры в `/games/my-game`
2. Напишите регистратор index.ts
```js
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GameInstance } from '~/game/game-instance.ts';
import type { FactoryItemGame } from '~/game/games-factory.ts';
import type { Game } from '~/game/types/game-structure.ts';
import { AssetsLoader } from '~/utils/assets-loader.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function getMyGameItem(): Promise<FactoryItemGame> {
  const loader = new AssetsLoader(path.join(__dirname, 'assets'), 'game.json');
  const gameInfo = JSON.parse(await loader.loadGameInfo()) as Game;
  return {
    id: gameInfo.id,
    label: gameInfo.name,
    description: gameInfo.description,
    instance: (req, handlers) => new GameInstance(req, loader, gameInfo, handlers),
  };
}
```
3. Зарегистрируйте игру в фабрике `src/game/games-factory.ts`
4. Внутри создайте `assets/` и поместите туда:
`game.json` – основной файл игры.
Файлы этапов (например `stage_1.json`, `stage_2.json`).

### Формат JSON‑файлов

#### Основной `game.json`

```json
{
  "id": "unique_id",
  "name": "Название игры",
  "description": "Описание (можно HTML)",
  "initialPhaseId": "id_первого_этапа",
  "stages": [
    { "id": "stage_1", "file": "stage_1.json" }
  ]
}
```

#### Файл этапа (например `stage_1.json`)
```json
{
  "id": "stage_1",
  "name": "Название этапа",
  "messages": [
    {
      "id": "msg1",
      "type": "message",
      "author": "Имя",
      "text": "Текст",
      "parseMode": "HTML",
      "delay": 1000
    },
    {
      "id": "puzzle1",
      "type": "puzzle",
      "author": "Имя",
      "question": "Вопрос?",
      "answers": [
        {
          "text": "Правильный ответ",
          "transition": "stage_2",
          "immediateResponse": [ { "type": "message", "text": "Верно!" } ]
        }
      ],
      "incorrectResponse": [ { "type": "message", "text": "Неверно" } ],
      "delay": 2000
    }
  ]
}
```

