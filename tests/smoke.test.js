// Validação rápida: 1 VU, 1 iteração de cada fluxo. Todos os checks devem passar.
import { prepareTestData } from '../src/helpers/setup.js';
import { customerJourney } from '../src/flows/customerJourney.js';
import { checkout } from '../src/flows/checkout.js';

export const options = {
  vus: 1,
  iterations: 1,
  thresholds: { checks: ['rate==1'] },
};

export function setup() {
  return prepareTestData();
}

export default function (data) {
  customerJourney(data);
  checkout(data);
}
