import exec from 'k6/execution';
import { randomInt, randomItem } from './random.js';

// Identificador único: VU + iteração + timestamp + aleatório.
// Evita e-mails/nomes repetidos entre VUs, iterações e execuções diferentes do teste.
function uniqueId() {
  return `${exec.vu.idInTest}-${exec.vu.iterationInScenario}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}

export function generateUser() {
  const id = uniqueId();
  return { name: `Usuario Performance ${id}`, email: `perf.${id}@loadtest.local`, password: 'Senha@123' };
}

export function generateProduct(categoryIds) {
  const id = uniqueId();
  return {
    name: `Produto Performance ${id}`,
    description: `Produto gerado pelo teste de carga ${id}`,
    categoryId: randomItem(categoryIds),
    price: Number((Math.random() * 4990 + 10).toFixed(2)),
    stock: randomInt(10, 200),
  };
}
