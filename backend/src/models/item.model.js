const pool = require('../config/db');

// Acepta tanto `category` (slug) como `category_id` (numérico), igual con price.
function pickFilter(raw, ...keys) {
  for (const k of keys) {
    if (raw[k] !== undefined && raw[k] !== '') return raw[k];
  }
  return undefined;
}

async function findAll(filters = {}) {
  const conditions = [];
  const params = [];

  const userId = filters.userId;
  if (userId) {
    conditions.push('i.user_id = ?');
    params.push(userId);
    if (filters.status) {
      conditions.push('i.status = ?');
      params.push(filters.status);
    }
  } else {
    conditions.push("i.status = 'published'");
  }

  const category   = pickFilter(filters, 'category', 'category_id');
  const brand      = pickFilter(filters, 'brand',    'brand_id');
  const minPrice   = pickFilter(filters, 'minPrice', 'min_price');
  const maxPrice   = pickFilter(filters, 'maxPrice', 'max_price');
  const condition  = filters.condition;
  const search     = filters.search;

  if (category) {
    if (/^\d+$/.test(String(category))) {
      conditions.push('c.id = ?');
    } else {
      conditions.push('c.slug = ?');
    }
    params.push(category);
  }
  if (brand) {
    if (/^\d+$/.test(String(brand))) {
      conditions.push('b.id = ?');
    } else {
      conditions.push('b.slug = ?');
    }
    params.push(brand);
  }
  if (minPrice) { conditions.push('i.price >= ?'); params.push(minPrice); }
  if (maxPrice) { conditions.push('i.price <= ?'); params.push(maxPrice); }
  if (condition){ conditions.push('i.item_condition = ?'); params.push(condition); }
  if (search)   { conditions.push('i.title LIKE ?');    params.push(`%${search}%`); }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const page     = Math.max(1, parseInt(filters.page, 10) || 1);
  const perPage  = Math.min(100, Math.max(1, parseInt(filters.per_page ?? filters.perPage, 10) || 12));
  const offset   = (page - 1) * perPage;

  const [rows] = await pool.query(
    `SELECT i.id, i.title, i.model, i.price, i.item_condition, i.status, i.location, i.latitude, i.longitude, i.created_at,
            c.id AS category_id, c.name AS category_name,
            b.id AS brand_id, b.name AS brand_name,
            u.id AS user_id, u.username,
            (SELECT url FROM item_photos WHERE item_id = i.id ORDER BY sort_order LIMIT 1) AS cover_photo
     FROM items i
     JOIN categories c ON c.id = i.category_id
     LEFT JOIN brands b ON b.id = i.brand_id
     JOIN users u ON u.id = i.user_id
     ${where}
     ORDER BY i.created_at DESC
     LIMIT ? OFFSET ?`,
    [...params, perPage, offset]
  );

  const [countRows] = await pool.query(
    `SELECT COUNT(*) AS total
     FROM items i
     JOIN categories c ON c.id = i.category_id
     LEFT JOIN brands b ON b.id = i.brand_id
     ${where}`,
    params
  );

  return {
    results: rows,
    total: countRows[0].total,
    page,
    per_page: perPage,
    total_pages: Math.ceil(countRows[0].total / perPage),
  };
}

async function findById(id) {
  const [rows] = await pool.query(
    `SELECT i.id, i.title, i.model, i.description, i.specs, i.price, i.item_condition, i.status,
            i.location, i.latitude, i.longitude, i.created_at, i.updated_at,
            i.category_id, c.name AS category_name,
            i.brand_id, b.name AS brand_name,
            i.user_id, u.username, u.avatar_url
     FROM items i
     JOIN categories c ON c.id = i.category_id
     LEFT JOIN brands b ON b.id = i.brand_id
     JOIN users u ON u.id = i.user_id
     WHERE i.id = ?`,
    [id]
  );
  if (!rows[0]) return null;

  const [photos] = await pool.query(
    'SELECT id, url, sort_order FROM item_photos WHERE item_id = ? ORDER BY sort_order',
    [id]
  );

  return { ...rows[0], photos };
}

async function create({ user_id, category_id, brand_id, title, model, description, specs, price, item_condition, status, location, latitude, longitude }) {
  const [result] = await pool.query(
    `INSERT INTO items (user_id, category_id, brand_id, title, model, description, specs, price, item_condition, status, location, latitude, longitude)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [user_id, category_id, brand_id || null, title, model || null, description || null,
     specs ? JSON.stringify(specs) : null, price, item_condition, status || 'draft',
     location || null, latitude ?? null, longitude ?? null]
  );
  return result.insertId;
}

async function update(id, { category_id, brand_id, title, model, description, specs, price, item_condition, status, location, latitude, longitude }) {
  const [result] = await pool.query(
    `UPDATE items
     SET category_id = ?, brand_id = ?, title = ?, model = ?, description = ?, specs = ?,
         price = ?, item_condition = ?, status = ?, location = ?, latitude = ?, longitude = ?
     WHERE id = ?`,
    [category_id, brand_id || null, title, model || null, description || null,
     specs ? JSON.stringify(specs) : null, price, item_condition, status,
     location || null, latitude ?? null, longitude ?? null, id]
  );
  return result.affectedRows;
}

async function updateStatus(id, status) {
  const [result] = await pool.query(
    'UPDATE items SET status = ? WHERE id = ?',
    [status, id]
  );
  return result.affectedRows;
}

async function remove(id) {
  const [result] = await pool.query('DELETE FROM items WHERE id = ?', [id]);
  return result.affectedRows;
}

async function categoryExists(id) {
  const [rows] = await pool.query('SELECT id FROM categories WHERE id = ?', [id]);
  return rows.length > 0;
}

async function brandExists(id) {
  const [rows] = await pool.query('SELECT id FROM brands WHERE id = ?', [id]);
  return rows.length > 0;
}

module.exports = { findAll, findById, create, update, updateStatus, remove, categoryExists, brandExists };
