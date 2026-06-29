const pool = require('../config/db');

async function create({ reviewer_id, reviewed_id, item_id, score, comment }) {
  const [result] = await pool.query(
    'INSERT INTO valuations (reviewer_id, reviewed_id, item_id, score, comment) VALUES (?, ?, ?, ?, ?)',
    [reviewer_id, reviewed_id, item_id, score, comment || null]
  );
  return result.insertId;
}

async function findByUser(userId) {
  const [rows] = await pool.query(
    `SELECT v.id, v.score, v.comment, v.created_at,
            v.item_id, i.title AS item_title,
            reviewer.username AS reviewer_username
     FROM valuations v
     JOIN items i       ON i.id = v.item_id
     JOIN users reviewer ON reviewer.id = v.reviewer_id
     WHERE v.reviewed_id = ?
     ORDER BY v.created_at DESC`,
    [userId]
  );
  return rows;
}

async function summaryForUser(userId) {
  const [rows] = await pool.query(
    `SELECT COUNT(*) AS total, COALESCE(AVG(score), 0) AS avg_score
     FROM valuations WHERE reviewed_id = ?`,
    [userId]
  );
  return { total: rows[0].total, average: Number(rows[0].avg_score).toFixed(2) };
}

module.exports = { create, findByUser, summaryForUser };
