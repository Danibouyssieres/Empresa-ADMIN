export const config = {
  runtime: 'edge',
};

const VALID_USERS = new Set([
  'contacto@movilidadysaludasistida.cl',
  'movilidadysaludasistida@gmail.com',
  'admin',
  'supervisor',
]);

const DEFAULT_PASSWORDS = [
  'msa2026admin',
  'MSA2026Admin',
  'admin123',
  'msa2026',
  'admin',
];

export default async function handler(req) {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json; charset=utf-8',
  };

  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers });
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ ok: false, error: 'Método no permitido' }), {
      status: 405,
      headers,
    });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const user = String(body.user || '').trim().toLowerCase();
    const pass = String(body.pass || '').trim();

    const envUsers = (process.env.ADMIN_USERS || '')
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    const allowedUsers = envUsers.length ? new Set(envUsers) : VALID_USERS;

    const envPasswords = (process.env.ADMIN_PASSWORDS || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const allowedPasswords = new Set(envPasswords.length ? envPasswords : DEFAULT_PASSWORDS);

    if (!allowedUsers.has(user) || !allowedPasswords.has(pass)) {
      return new Response(JSON.stringify({ ok: false, error: 'Credenciales incorrectas' }), {
        status: 401,
        headers,
      });
    }

    const token = 'msa-auth-' + Date.now() + '-' + Math.random().toString(36).slice(2, 11);
    const session = {
      role: 'admin',
      roleLabel: 'Superadmin',
      name: 'Supervisión Central y Operaciones',
      user: 'contacto@movilidadysaludasistida.cl',
      permissions: ['all', 'gestion', 'finanzas', 'terreno', 'calendario', 'staff'],
      token,
      loginAt: new Date().toISOString(),
    };

    return new Response(JSON.stringify({ ok: true, token, session }), {
      status: 200,
      headers,
    });
  } catch (err) {
    return new Response(JSON.stringify({ ok: false, error: 'Error de autenticación' }), {
      status: 500,
      headers,
    });
  }
}
