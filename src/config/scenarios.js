import { SCENARIO, PEAK_VUS, PEAK_RATE, TIME_SCALE } from './env.js';

const dur = (seconds) => `${Math.max(1, Math.round(seconds * TIME_SCALE))}s`;
const CLOSED_TOTAL_SECONDS = 180;

export function buildScenarios() {
  const scenarios = {};

  // MODELO FECHADO: a carga é definida pela quantidade de usuários virtuais (VUs).
  // Se a API fica lenta, cada VU demora mais para terminar a iteração e o throughput cai.
  if (SCENARIO === 'all' || SCENARIO === 'closed') {
    scenarios.closed_customer_journey = {
      executor: 'ramping-vus',
      exec: 'closedCustomerJourney',
      startVUs: 0,
      gracefulRampDown: '10s',
      stages: [
        { duration: dur(30), target: Math.ceil(PEAK_VUS * 0.2) }, // rampup
        { duration: dur(60), target: Math.ceil(PEAK_VUS * 0.6) },
        { duration: dur(60), target: PEAK_VUS },                  // pico
        { duration: dur(30), target: 0 },                         // rampdown
      ],
    };
  }

  // MODELO ABERTO: a carga é definida pela taxa de chegada (iterações/s),
  // independente do tempo de resposta da API. Se a API fica lenta, as iterações se acumulam.
  if (SCENARIO === 'all' || SCENARIO === 'open') {
    scenarios.open_checkout = {
      executor: 'ramping-arrival-rate',
      exec: 'openCheckout',
      startTime: SCENARIO === 'all' ? dur(CLOSED_TOTAL_SECONDS + 15) : '0s',
      startRate: 1,
      timeUnit: '1s',
      preAllocatedVUs: Math.ceil(PEAK_RATE * 3),
      maxVUs: Math.ceil(PEAK_RATE * 12),
      stages: [
        { duration: dur(20), target: Math.ceil(PEAK_RATE * 0.3) }, // rampup
        { duration: dur(40), target: Math.ceil(PEAK_RATE * 0.7) },
        { duration: dur(40), target: PEAK_RATE },                  // pico
        { duration: dur(20), target: 0 },                          // rampdown
      ],
    };
  }

  return scenarios;
}
