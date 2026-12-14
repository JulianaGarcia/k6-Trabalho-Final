// Jornada do MODELO FECHADO: cadastro -> login -> navegação -> busca -> carrinho
import { register, login, me } from '../requests/auth.js';
import { listCategories, listProducts, getProduct, getStock, searchProducts, createProduct } from '../requests/catalog.js';
import { addItem, getCart } from '../requests/cart.js';
import { jsonField } from '../helpers/http.js';
import { generateUser, generateProduct } from '../helpers/generators.js';
import { searchTerms } from '../helpers/data.js';
import { randomItem, think } from '../helpers/random.js';

export function customerJourney(data) {
  // 1) Cadastro com dados únicos (e-mail nunca repete)
  const user = generateUser();
  const reg = register(user);
  if (reg.status !== 201) return;

  // 2) Login com o usuário recém-criado e reaproveitamento do token
  const token = login(user.email, user.password);
  if (!token) return;
  me(token, user.email);
  think();

  // 3) Navegação guiada pela massa de dados (Data Driven)
  const row = randomItem(searchTerms);
  listCategories();
  const list = listProducts({ category: row.category, minPrice: row.minPrice, maxPrice: row.maxPrice, page: 1, limit: 10 });
  const items = jsonField(list, 'items') || [];
  think();

  // 4) Reaproveita um id vindo da resposta anterior
  if (items.length > 0) {
    const product = randomItem(items);
    getProduct(product.id);
    getStock(product.id);
    think();
    addItem(token, product.id, 1);
    getCart(token);
    think();
  }

  // 5) Busca textual
  searchProducts({ q: row.term, page: 1, limit: 10 });

  // 6) Em ~20% das iterações um produto novo e único é cadastrado com o token do admin (vindo do setup)
  if (Math.random() < 0.2) {
    createProduct(data.adminToken, generateProduct(data.categoryIds));
  }
  think();
}
