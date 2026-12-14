import { buildScenarios } from '../src/config/scenarios.js';
import { buildThresholds } from '../src/config/thresholds.js';
import { prepareTestData } from '../src/helpers/setup.js';
import { customerJourney } from '../src/flows/customerJourney.js';
import { checkout } from '../src/flows/checkout.js';

export const options = {
  scenarios: buildScenarios(),
  thresholds: buildThresholds(),
  summaryTrendStats: ['avg', 'min', 'med', 'p(90)', 'p(95)', 'p(99)', 'max'],
};

export function setup() {
  return prepareTestData();
}

export function closedCustomerJourney(data) {
  customerJourney(data);
}

export function openCheckout(data) {
  checkout(data);
}
