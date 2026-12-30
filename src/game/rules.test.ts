import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_QUEST_STATE,
  getActiveQuestObjective,
  verifySecretCode,
  resolveWalkPosition,
  createEmptyBoard,
  rotateMatrixCW,
  canPlacePiece,
  lockPieceToBoard,
  clearCompletedLines,
  calculateTetrisScore,
  sanitizeGiftConfig,
  TETROMINOES,
} from './rules';
import { DEFAULT_GIFT_CONFIG } from '../data/defaultGift';

test('quest objective advances cleanly through all birthday milestones', () => {
  const q0 = { ...INITIAL_QUEST_STATE };
  assert.equal(getActiveQuestObjective(q0, 'outdoor').step, 1);

  const q1 = { ...q0, readMailbox: true };
  assert.equal(getActiveQuestObjective(q1, 'outdoor').step, 2);

  const q2 = { ...q1, hasKey: true };
  assert.equal(getActiveQuestObjective(q2, 'outdoor').step, 3);

  const q3 = { ...q2, enteredHouse: true };
  assert.equal(getActiveQuestObjective(q3, 'indoor').step, 4);

  const q4 = { ...q3, talkedToRosyid: true, readScroll: true };
  assert.equal(getActiveQuestObjective(q4, 'indoor').step, 5);
  assert.equal(getActiveQuestObjective(q4, 'indoor').completed, false);

  const q5 = { ...q4, blewCandles: true };
  assert.equal(getActiveQuestObjective(q5, 'indoor').completed, true);
});

test('secret code verification ignores case and extra spaces', () => {
  assert.equal(verifySecretCode('della2026', 'DELLA2026'), true);
  assert.equal(verifySecretCode('  della 2026 ', 'DELLA2026'), true);
  assert.equal(verifySecretCode('wrongcode', 'DELLA2026'), false);
  assert.equal(verifySecretCode('anything', '   '), true);
});

test('walk collision stops player from leaving bounds or piercing obstacles', () => {
  const bounds = { minX: -5, maxX: 5, minZ: -5, maxZ: 5 };
  const colliders = [{ minX: -1, maxX: 1, minZ: -1, maxZ: 1 }];

  const clamped = resolveWalkPosition(0, 2, 10, 10, 0.5, bounds, []);
  assert.equal(clamped.x, 4.5);
  assert.equal(clamped.z, 4.5);

  const blocked = resolveWalkPosition(0, -2, 0, -0.5, 0.5, bounds, colliders);
  assert.equal(blocked.z, -2);
});

test('sanitizeGiftConfig preserves valid defaults when malformed data passed', () => {
  const merged = sanitizeGiftConfig({ recipientName: '   ', photos: [] }, DEFAULT_GIFT_CONFIG);
  assert.equal(merged.recipientName, 'Della Fazline');
  assert.equal(merged.photos.length, DEFAULT_GIFT_CONFIG.photos.length);

  const updated = sanitizeGiftConfig({ recipientName: 'Della Tersayang' }, DEFAULT_GIFT_CONFIG);
  assert.equal(updated.recipientName, 'Della Tersayang');
});

test('tetris rotation, collision, lock, line clear, and score work accurately', () => {
  const rotated = rotateMatrixCW(TETROMINOES.T.matrix);
  assert.equal(rotated[0][1], 1);
  assert.equal(rotated[1][2], 1);
  assert.equal(rotated[2][1], 1);

  const board = createEmptyBoard(6, 4);
  const piece = {
    type: 'I' as const,
    matrix: [[1, 1, 1, 1]],
    x: 0,
    y: 5,
    color: '#4ea8de',
  };
  assert.equal(canPlacePiece(board, piece, 0, 0), true);
  assert.equal(canPlacePiece(board, piece, 1, 0), false);
  assert.equal(canPlacePiece(board, piece, 0, 1), false);

  const locked = lockPieceToBoard(board, piece);
  const cleared = clearCompletedLines(locked);
  assert.equal(cleared.linesCleared, 1);
  assert.equal(cleared.board[5].every((cell) => cell === null), true);
  assert.equal(calculateTetrisScore(2, 2), 600);
});
