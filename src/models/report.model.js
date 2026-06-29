const pool = require('../config/db');

async function create({ item_id, reporter_id, reason }) {
  const [result] = await pool.query(
    'INSERT INTO reports (item_id, reporter_id, reason) VALUES (?, ?, ?)',
    [item_id, reporter_id, reason]
  );
  return result.insertId;
}

async function findAllPending() {
  const [rows] = await pool.query(`
    SELECT r.id, r.item_id, r.reporter_id, r.reason, r.status, r.created_at,
           i.title AS item_title, i.status AS item_status,
           u.username AS reporter_username
    FROM reports r
    JOIN items i ON i.id = r.item_id
    JOIN users u ON u.id = r.reporter_id
    WHERE r.status = 'pending'
    ORDER BY r.created_at DESC
  `);
  return rows;
}

async function findById(id) {
  const [rows] = await pool.query(`
    SELECT r.*, i.title AS item_title, i.status AS item_status, i.user_id AS item_owner_id,
           u.username AS reporter_username
    FROM reports r
    JOIN items i ON i.id = r.item_id
    JOIN users u ON u.id = r.reporter_id
    WHERE r.id = ?
  `, [id]);
  return rows[0] || null;
}

async function resolve(id, { moderator_id, decision, note }) {
  const newItemStatus = decision === 'resolved_removed' ? 'removed' : 'published';
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [reportRes] = await conn.query(
      `UPDATE reports
       SET status = ?, moderator_id = ?, moderator_note = ?, resolved_at = NOW()
       WHERE id = ? AND status = 'pending'`,
      [decision, moderator_id, note || null, id]
    );
    if (reportRes.affectedRows === 0) {
      await conn.rollback();
      return 0;
    }
    const [reportRow] = await conn.query('SELECT item_id FROM reports WHERE id = ?', [id]);
    await conn.query('UPDATE items SET status = ? WHERE id = ?', [newItemStatus, reportRow[0].item_id]);
    await conn.commit();
    return 1;
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
}

module.exports = { create, findAllPending, findById, resolve };
