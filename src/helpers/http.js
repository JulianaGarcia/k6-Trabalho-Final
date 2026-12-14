import http from 'k6/http';
import { BASE_URL } from '../config/env.js';

const okStatuses = http.expectedStatuses({ min: 200, max: 399 });

function params(endpoint, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  return { headers, tags: { endpoint, name: endpoint }, responseCallback: okStatuses };
}

export function qs(query = {}) {
  const parts = Object.keys(query)
    .filter((k) => query[k] !== undefined && query[k] !== null)
    .map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(query[k])}`);
  return parts.length ? `?${parts.join('&')}` : '';
}

export const get = (path, endpoint, token) => http.get(`${BASE_URL}${path}`, params(endpoint, token));
export const post = (path, endpoint, body, token) =>
  http.post(`${BASE_URL}${path}`, body === undefined ? null : JSON.stringify(body), params(endpoint, token));


export function jsonField(res, selector) {
  try {
    return res.json(selector);
  } catch (e) {
    return undefined;
  }
}
