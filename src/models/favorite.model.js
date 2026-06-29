const pool = require('../config/db');

async function findByUser(userId) {
  const [rows] = await pool.query(
    `SELECT i.id, i.title, i.model, i.price, i.item_condition, i.status, i.location, i.created_at,
            c.name AS category_name,
            b.name AS brand_name,
            (SELECT url FROM item_photos WHERE item_id = i.id ORDER BY sort_order LIMIT 1) AS cover_photo,
            f.created_at AS favorited_at
     FROM favorites f
     JOIN items i ON i.id = f.item_id
     JOIN categories c ON c.id = i.category_id
     LEFT JOIN brands b ON b.id = i.brand_id
     WHERE f.user_id = ?
     ORDER BY f.created_at DESC`,
    [userId]
  );
  return rows;
}

async function add(userId, itemId) {
  const [result] = await pool.query(
    'INSERT INTO favorites (user_id, item_id) VALUES (?, ?)',
    [userId, itemId]
  );
  return result.insertId;
}

async function remove(userId, itemId) {
  const [result] = await pool.query(
    'DELETE FROM favorites WHERE user_id = ? AND item_id = ?',
    [userId, itemId]
  );
  return result.affectedRows;
}

async function has(userId, itemId) {
  const [rows] = await pool.query(
    'SELECT 1 FROM favorites WHERE user_id = ? AND item_id = ? LIMIT 1',
    [userId, itemId]
  );
  return rows.length > 0;
}

async function favoriteIdsForUser(userId, itemIds) {
  if (!itemIds.length) return new Set();
  const [rows] = await pool.query(
    'SELECT item_id FROM favorites WHERE user_id = ? AND item_id IN (?)',
    [userId, itemIds]
  );
  return new Set(rows.map(r => r.item_id));
}

module.exports = { findByUser, add, remove, has, favoriteIdsForUser };
