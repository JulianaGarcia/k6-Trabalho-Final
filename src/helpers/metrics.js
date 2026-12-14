import { Trend, Counter, Rate } from 'k6/metrics';

// Métricas customizadas 
export const loginDuration = new Trend('login_duration', true);
export const orderCreationDuration = new Trend('order_creation_duration', true);
export const usersRegistered = new Counter('users_registered');
export const productsCreated = new Counter('products_created');
export const ordersCreated = new Counter('orders_created');
export const orderSuccessRate = new Rate('order_success_rate');
export const serviceUnavailable503 = new Counter('app_errors_503');
