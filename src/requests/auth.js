import { check } from 'k6';
import { get, post, jsonField } from '../helpers/http.js';
import { loginDuration, usersRegistered } from '../helpers/metrics.js';

export function register(user) {
  const res = post('/auth/register', 'auth_register', user);
  const ok = check(res, {
    'register: status 201': (r) => r.status === 201,
    'register: retorna id do usuário': (r) => jsonField(r, 'user.id') !== undefined,
  });
  if (ok) usersRegistered.add(1);
  return res;
}

// Retorna o token JWT (ou null) para ser reaproveitado nas próximas requests
export function login(email, password) {
  const res = post('/auth/login', 'auth_login', { email, password });
  loginDuration.add(res.timings.duration);
  const ok = check(res, {
    'login: status 200': (r) => r.status === 200,
    'login: retorna token JWT': (r) => typeof jsonField(r, 'token') === 'string',
  });
  return ok ? res.json('token') : null;
}

export function me(token, expectedEmail) {
  const res = get('/auth/me', 'auth_me', token);
  check(res, {
    'auth/me: status 200': (r) => r.status === 200,
    'auth/me: e-mail do usuário autenticado confere': (r) => jsonField(r, 'user.email') === expectedEmail,
  });
  return res;
}
