import { check } from 'k6';
import { get, post, qs, jsonField } from '../helpers/http.js';
import { productsCreated } from '../helpers/metrics.js';

export function status() {
  const res = get('/status', 'status');
  check(res, { 'status: 200 e ok': (r) => r.status === 200 && jsonField(r, 'status') === 'ok' });
  return res;
}

export function listCategories() {
  const res = get('/categories', 'categories_list');
  check(res, { 'categories: status 200': (r) => r.status === 200 });
  return res;
}

export function listProducts(query) {
  const res = get(`/products${qs(query)}`, 'products_list');
  check(res, {
    'products: status 200': (r) => r.status === 200,
    'products: retorna lista paginada': (r) => Array.isArray(jsonField(r, 'items')),
  });
  return res;
}

export function getProduct(id) {
  const res = get(`/products/${id}`, 'product_detail');
  check(res, {
    'product: status 200': (r) => r.status === 200,
    'product: id confere': (r) => jsonField(r, 'id') === id,
  });
  return res;
}

export function getStock(id) {
  const res = get(`/products/${id}/stock`, 'product_stock');
  check(res, { 'stock: status 200': (r) => r.status === 200 });
  return res;
}

export function createProduct(token, product) {
  const res = post('/products', 'product_create', product, token);
  const ok = check(res, {
    'product create: status 201': (r) => r.status === 201,
    'product create: nome confere': (r) => jsonField(r, 'name') === product.name,
  });
  if (ok) productsCreated.add(1);
  return res;
}

export function searchProducts(query) {
  const res = get(`/search/products${qs(query)}`, 'search_products');
  check(res, {
    'search: status 200': (r) => r.status === 200,
    'search: retorna lista paginada': (r) => Array.isArray(jsonField(r, 'items')),
  });
  return res;
}
