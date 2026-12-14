import { SLO_AVG_MS, SLO_ERROR_RATE } from './env.js';

export const ENDPOINTS = [
  'status', 'auth_register', 'auth_login', 'auth_me',
  'categories_list', 'products_list', 'product_detail', 'product_stock', 'product_create',
  'search_products', 'cart_add', 'cart_get',
  'orders_create', 'orders_get', 'orders_list',
];

export function buildThresholds() {
  const thresholds = {
    
    http_req_duration: [`avg<${SLO_AVG_MS}`],
    http_req_failed: [`rate<${SLO_ERROR_RATE}`],
    checks: ['rate>0.95'],

    // Métricas customizadas
    order_creation_duration: ['p(95)<1000'],
    order_success_rate: ['rate>0.99'],
  };

  // SLO por endpoint: mostra QUAL endpoint violou o SLO 
  for (const e of ENDPOINTS) {
    thresholds[`http_req_duration{endpoint:${e}}`] = [`avg<${SLO_AVG_MS}`];
    thresholds[`http_req_failed{endpoint:${e}}`] = [`rate<${SLO_ERROR_RATE}`];
  }
  return thresholds;
}
