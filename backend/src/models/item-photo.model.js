const pool = require('../config/db');

const MAX_PHOTOS = 8;

async function findByItem(itemId) {
  const [rows] = await pool.query(
    'SELECT id, url, sort_order FROM item_photos WHERE item_id = ? ORDER BY sort_order, id',
    [itemId]
  );
  return rows;
}

async function countByItem(itemId) {
  const [rows] = await pool.query('SELECT COUNT(*) AS n FROM item_photos WHERE item_id = ?', [itemId]);
  return rows[0].n;
}

async function createMany(itemId, urls) {
  if (!urls?.length) return [];
  const [startRow] = await pool.query(
    'SELECT COALESCE(MAX(sort_order), -1) + 1 AS next FROM item_photos WHERE item_id = ?',
    [itemId]
  );
  let sort = startRow[0].next;
  const values = urls.map(() => '(?, ?, ?)').join(', ');
  const params = [];
  for (const url of urls) {
    params.push(itemId, url, sort++);
  }
  const [result] = await pool.query(
    `INSERT INTO item_photos (item_id, url, sort_order) VALUES ${values}`,
    params
  );
  return result.insertId;
}

async function remove(photoId, itemId) {
  const [result] = await pool.query(
    'DELETE FROM item_photos WHERE id = ? AND item_id = ?',
    [photoId, itemId]
  );
  return result.affectedRows;
}

module.exports = { findByItem, countByItem, createMany, remove, MAX_PHOTOS };
