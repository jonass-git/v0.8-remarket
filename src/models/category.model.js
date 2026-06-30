const pool = require('../config/db');

async function findAllTree() {
  const [rows] = await pool.query(
    'SELECT id, parent_id, name, slug FROM categories ORDER BY parent_id IS NULL DESC, name'
  );
  const byId = new Map(rows.map(r => [r.id, { ...r, children: [] }]));
  const roots = [];
  for (const r of rows) {
    const node = byId.get(r.id);
    if (r.parent_id && byId.has(r.parent_id)) {
      byId.get(r.parent_id).children.push(node);
    } else {
      roots.push(node);
    }
  }
  return roots;
}

async function findAll() {
  const [rows] = await pool.query(
    'SELECT id, parent_id, name, slug, created_at FROM categories ORDER BY name'
  );
  return rows;
}

async function findById(id) {
  const [rows] = await pool.query(
    'SELECT id, parent_id, name, slug, created_at FROM categories WHERE id = ?',
    [id]
  );
  return rows[0] || null;
}

async function create({ parent_id, name, slug }) {
  const [result] = await pool.query(
    'INSERT INTO categories (parent_id, name, slug) VALUES (?, ?, ?)',
    [parent_id || null, name, slug]
  );
  return result.insertId;
}

async function update(id, { parent_id, name, slug }) {
  const [result] = await pool.query(
    'UPDATE categories SET parent_id = ?, name = ?, slug = ? WHERE id = ?',
    [parent_id || null, name, slug, id]
  );
  return result.affectedRows;
}

async function remove(id) {
  const [result] = await pool.query('DELETE FROM categories WHERE id = ?', [id]);
  return result.affectedRows;
}

module.exports = { findAll, findAllTree, findById, create, update, remove };
