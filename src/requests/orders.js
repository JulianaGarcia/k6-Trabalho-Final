import { check } from 'k6';
import { get, post, qs, jsonField } from '../helpers/http.js';
import {
  orderCreationDuration,
  ordersCreated,
  orderSuccessRate,
  serviceUnavailable503,
} from '../helpers/metrics.js';

export function createOrder(token) {
  const res = post('/orders', 'orders_create', undefined, token);
  const created = res.status === 201;
  orderCreationDuration.add(res.timings.duration);
  orderSuccessRate.add(created);
  if (created) ordersCreated.add(1);
  if (res.status === 503) serviceUnavailable503.add(1);
  check(res, {
    'order create: status 201': (r) => r.status === 201,
    'order create: status PENDING': (r) => jsonField(r, 'status') === 'PENDING',
  });
  return res;
}

export function getOrder(token, id) {
  const res = get(`/orders/${id}`, 'orders_get', token);
  check(res, {
    'order get: status 200': (r) => r.status === 200,
    'order get: id confere': (r) => jsonField(r, 'id') === id,
  });
  return res;
}

export function listOrders(token, query) {
  const res = get(`/orders${qs(query)}`, 'orders_list', token);
  if (res.status === 503) serviceUnavailable503.add(1);
  check(res, {
    'orders list: status 200': (r) => r.status === 200,
    'orders list: retorna items': (r) => Array.isArray(jsonField(r, 'items')),
  });
  return res;
}
