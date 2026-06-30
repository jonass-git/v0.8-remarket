const pool = require('../config/db');

async function create({ conversation_id, sender_id, content }) {
  const [result] = await pool.query(
    'INSERT INTO messages (conversation_id, sender_id, content) VALUES (?, ?, ?)',
    [conversation_id, sender_id, content]
  );
  return result.insertId;
}

async function findByConversation(conversationId) {
  const [rows] = await pool.query(
    `SELECT id, conversation_id, sender_id, content, is_read, sent_at
     FROM messages
     WHERE conversation_id = ?
     ORDER BY sent_at ASC`,
    [conversationId]
  );
  return rows;
}

async function markAsRead(conversationId, readerId) {
  const [result] = await pool.query(
    'UPDATE messages SET is_read = TRUE WHERE conversation_id = ? AND sender_id <> ?',
    [conversationId, readerId]
  );
  return result.affectedRows;
}

module.exports = { create, findByConversation, markAsRead };
