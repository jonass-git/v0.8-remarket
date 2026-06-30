const pool = require('../config/db');

async function findOrCreate({ item_id, buyer_id, seller_id }) {
  const [existing] = await pool.query(
    `SELECT id FROM conversations
     WHERE item_id = ? AND buyer_id = ? AND seller_id = ?
     LIMIT 1`,
    [item_id, buyer_id, seller_id]
  );
  if (existing[0]) return { id: existing[0].id, created: false };

  const [result] = await pool.query(
    'INSERT INTO conversations (item_id, buyer_id, seller_id) VALUES (?, ?, ?)',
    [item_id, buyer_id, seller_id]
  );
  return { id: result.insertId, created: true };
}

async function findByUser(userId) {
  const [rows] = await pool.query(
    `SELECT c.id AS conversation_id, c.item_id, c.created_at,
            i.title AS item_title,
            buyer.username  AS buyer_username,
            seller.username AS seller_username,
            (SELECT content FROM messages WHERE conversation_id = c.id ORDER BY sent_at DESC LIMIT 1) AS last_message,
            (SELECT sent_at FROM messages WHERE conversation_id = c.id ORDER BY sent_at DESC LIMIT 1) AS last_message_at
     FROM conversations c
     JOIN items i       ON i.id = c.item_id
     JOIN users buyer   ON buyer.id = c.buyer_id
     JOIN users seller  ON seller.id = c.seller_id
     WHERE c.buyer_id = ? OR c.seller_id = ?
     ORDER BY c.created_at DESC`,
    [userId, userId]
  );
  return rows;
}

async function findById(id) {
  const [rows] = await pool.query(
    `SELECT c.id, c.item_id, c.buyer_id, c.seller_id, c.created_at,
            i.title AS item_title,
            buyer.username  AS buyer_username,
            seller.username AS seller_username
     FROM conversations c
     JOIN items i       ON i.id = c.item_id
     JOIN users buyer   ON buyer.id = c.buyer_id
     JOIN users seller  ON seller.id = c.seller_id
     WHERE c.id = ?`,
    [id]
  );
  return rows[0] || null;
}

async function isParticipant(conversationId, userId) {
  const [rows] = await pool.query(
    'SELECT 1 FROM conversations WHERE id = ? AND (buyer_id = ? OR seller_id = ?) LIMIT 1',
    [conversationId, userId, userId]
  );
  return rows.length > 0;
}

module.exports = { findOrCreate, findByUser, findById, isParticipant };
