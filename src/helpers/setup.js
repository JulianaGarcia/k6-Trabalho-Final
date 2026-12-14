import exec from 'k6/execution';
import { check } from 'k6';
import { ADMIN_EMAIL, ADMIN_PASSWORD, BASE_URL } from '../config/env.js';
import { login } from '../requests/auth.js';
import { status, listCategories, listProducts } from '../requests/catalog.js';
import { jsonField } from './http.js';

// Executada UMA vez antes dos cenários. O retorno é entregue a todas as funções de cenário.
export function prepareTestData() {
  const st = status();
  if (st.status !== 200) {
    exec.test.abort(`API indisponível em ${BASE_URL}. Suba a API (npm start) antes de rodar o teste.`);
  }

  const adminToken = login(ADMIN_EMAIL, ADMIN_PASSWORD);
  check(adminToken, { 'setup: admin autenticado': (t) => t !== null });

  const categoryIds = (jsonField(listCategories(), 'items') || []).map((c) => c.id);
  const productTotal = jsonField(listProducts({ page: 1, limit: 1 }), 'total') || 100;

  return { adminToken, categoryIds, productTotal };
}
