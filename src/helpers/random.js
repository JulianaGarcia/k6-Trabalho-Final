import { sleep } from 'k6';
import { THINK_MIN, THINK_MAX } from '../config/env.js';

export const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
export const randomItem = (arr) => arr[Math.floor(Math.random() * arr.length)];

// Think time: pausa aleatória que simula o usuário lendo/decidindo entre ações
export function think(min = THINK_MIN, max = THINK_MAX) {
  sleep(min + Math.random() * (max - min));
}
