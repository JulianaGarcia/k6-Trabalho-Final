import { check } from 'k6';
import { get, post, jsonField } from '../helpers/http.js';

export function addItem(token, productId, quantity) {
  const res = post('/cart/items', 'cart_add', { productId, quantity }, token);
  check(res, {
    'cart add: status 201': (r) => r.status === 201,
    'cart add: item está no carrinho': (r) =>
      (jsonField(r, 'items') || []).some((i) => i.productId === productId),
  });
  return res;
}

export function getCart(token) {
  const res = get('/cart', 'cart_get', token);
  check(res, { 'cart: status 200': (r) => r.status === 200 });
  return res;
}
