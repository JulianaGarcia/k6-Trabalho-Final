// Fluxo do MODELO ABERTO: login -> carrinho -> pedido -> consulta de pedidos
import exec from 'k6/execution';
import { login } from '../requests/auth.js';
import { addItem } from '../requests/cart.js';
import { createOrder, getOrder, listOrders } from '../requests/orders.js';
import { jsonField } from '../helpers/http.js';
import { users } from '../helpers/data.js';
import { randomInt, think } from '../helpers/random.js';

export function checkout(data) {
  // Usuário vem da massa de dados. Índice sequencial => usuários diferentes em iterações
  // simultâneas (evita que duas iterações disputem o mesmo carrinho).
  const user = users[exec.scenario.iterationInTest % users.length];
  const token = login(user.email, user.password);
  if (!token) return;

  const productId = randomInt(1, data.productTotal);
  addItem(token, productId, randomInt(1, 2));
  think(0.2, 0.8);

  const order = createOrder(token);
  if (order.status === 201) {
    getOrder(token, jsonField(order, 'id')); // reaproveita o id do pedido criado
  }
  think(0.2, 0.8);
  listOrders(token);
}
