import type { GameSession, GamesManager } from '~/game/games-manager.ts';

import type { Reply } from '../bot-types/reply.ts';
import type { Update } from '../bot-types/update.ts';

export function status(
  update: Update,
  reply: Reply,
  gamesManager: GamesManager,
) {
  const message = update.message;
  if (!message) {
    return;
  }

  const chatId = message.chat.id;
  const state = formatGameStateMessage(gamesManager.getStateForChat(chatId));

  reply
    .sendMessage({
      chat_id: chatId,
      parse_mode: 'HTML',
      text: state,
    })
    .catch(() => {});
}

function formatGameStateMessage(data: GameSession): string {
  const { activeSession, game } = data;
  const lines: string[] = [];

  // Заголовок
  lines.push('<b>🎮 Состояние игры</b>\n');

  // Активна ли сессия
  lines.push(`<b>Активная сессия:</b> ${activeSession ? '✅ Да' : '❌ Нет'}`);

  if (activeSession && game) {
    // Данные об игре
    lines.push(`\n<b>Игра:</b>`);
    lines.push(`  <b>ID:</b> <code>${escapeHtml(game.game.id)}</code>`);
    lines.push(`  <b>Название:</b> ${escapeHtml(game.game.name)}`);
    lines.push(`  <b>Статус:</b> ${escapeHtml(game.game.status)}`);

    // Текущая стадия
    if (game.stage) {
      lines.push(`\n<b>Текущая стадия:</b>`);
      lines.push(`  <b>ID:</b> <code>${escapeHtml(game.stage.id)}</code>`);
      lines.push(`  <b>Название:</b> ${escapeHtml(game.stage.name)}`);

      // Пазл (если есть)
      if (game.stage.puzzle) {
        lines.push(`  <b>Пазл:</b> ${Boolean(game.stage.puzzle)}`);
      }

      if (game.stage.abortController !== undefined) {
        lines.push(
          `  <b>Можно прервать:</b> ${game.stage.abortController ? '✅' : '❌'}`,
        );
      }
    } else {
      lines.push(`\n<b>Стадия не определена</b>`);
    }
  } else {
    lines.push(`\n<b>Игра не запущена</b>`);
  }

  return lines.join('\n');
}

// Экранирование спецсимволов HTML
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
