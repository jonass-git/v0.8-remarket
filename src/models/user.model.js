const pool = require('../config/db');

async function findByUsername(username) {
  const [rows] = await pool.query(
    'SELECT id, username, email, password_hash, role, status FROM users WHERE username = ?',
    [username]
  );
  return rows[0] || null;
}

async function findByEmail(email) {
  const [rows] = await pool.query(
    'SELECT id, username, email, password_hash, role, status FROM users WHERE email = ?',
    [email]
  );
  return rows[0] || null;
}

async function findById(id) {
  const [rows] = await pool.query(
    'SELECT id, username, email, role, status, avatar_url, created_at FROM users WHERE id = ?',
    [id]
  );
  return rows[0] || null;
}

async function findAllPublic({ role, status, search, page = 1, perPage = 20 } = {}) {
  const conditions = [];
  const params = [];
  if (role)   { conditions.push('role = ?');   params.push(role); }
  if (status) { conditions.push('status = ?'); params.push(status); }
  if (search) { conditions.push('(username LIKE ? OR email LIKE ?)'); params.push(`%${search}%`, `%${search}%`); }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const offset = (page - 1) * perPage;

  const [rows] = await pool.query(
    `SELECT id, username, email, role, status, avatar_url, created_at FROM users ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
    [...params, perPage, offset]
  );
  const [countRows] = await pool.query(`SELECT COUNT(*) AS total FROM users ${where}`, params);
  return { results: rows, total: countRows[0].total, page, per_page: perPage, total_pages: Math.ceil(countRows[0].total / perPage) };
}

async function create({ username, email, password_hash }) {
  const [result] = await pool.query(
    'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
    [username, email, password_hash]
  );
  return result.insertId;
}

async function update(id, { username, email, avatar_url }) {
  const fields = [];
  const params = [];
  if (username !== undefined)  { fields.push('username = ?');  params.push(username); }
  if (email !== undefined)     { fields.push('email = ?');     params.push(email); }
  if (avatar_url !== undefined){ fields.push('avatar_url = ?'); params.push(avatar_url); }
  if (!fields.length) return 0;
  params.push(id);
  const [result] = await pool.query(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`, params);
  return result.affectedRows;
}

async function updateRole(id, role) {
  if (!['user', 'moderator', 'admin'].includes(role)) return 0;
  const [result] = await pool.query('UPDATE users SET role = ? WHERE id = ?', [role, id]);
  return result.affectedRows;
}

async function updateStatus(id, status) {
  if (!['active', 'blocked', 'deleted'].includes(status)) return 0;
  const [result] = await pool.query('UPDATE users SET status = ? WHERE id = ?', [status, id]);
  return result.affectedRows;
}

module.exports = { findByUsername, findByEmail, findById, findAllPublic, create, update, updateRole, updateStatus };
