// Variáveis de ambiente (k6 run -e NOME=valor ...). Todas têm valor padrão.
export const BASE_URL = (__ENV.BASE_URL || 'http://localhost:3000');

// all = modelo fechado e depois modelo aberto | closed | open
export const SCENARIO = (__ENV.SCENARIO || 'all').toLowerCase();

// Dimensionamento da carga
export const PEAK_VUS = Number(__ENV.PEAK_VUS || 100);   // modelo fechado: usuários virtuais no pico
export const PEAK_RATE = Number(__ENV.PEAK_RATE || 15); // modelo aberto: iterações por segundo no pico
export const TIME_SCALE = Number(__ENV.TIME_SCALE || 1); // 0.2 = executa as etapas em 20% do tempo

// Think time (segundos)
export const THINK_MIN = Number(__ENV.THINK_MIN || 1);
export const THINK_MAX = Number(__ENV.THINK_MAX || 3);

// Credenciais do usuário admin (criado pela própria API na inicialização)
export const ADMIN_EMAIL = __ENV.ADMIN_EMAIL || 'admin@ecommerce.local';
export const ADMIN_PASSWORD = __ENV.ADMIN_PASSWORD || '123456';

// SLO do enunciado
export const SLO_AVG_MS = Number(__ENV.SLO_AVG_MS || 400);
export const SLO_ERROR_RATE = Number(__ENV.SLO_ERROR_RATE || 0.01);
