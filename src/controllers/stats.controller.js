const pool = require('../config/db');

async function getStats(req, res, next) {
  try {
    const [users] = await pool.query(
      `SELECT
         SUM(status = 'active')  AS active,
         SUM(status = 'blocked') AS blocked,
         SUM(status = 'deleted') AS deleted,
         COUNT(*)               AS total
       FROM users`
    );
    const [items] = await pool.query(
      `SELECT
         SUM(status = 'draft')        AS draft,
         SUM(status = 'published')    AS published,
         SUM(status = 'under_review') AS under_review,
         SUM(status = 'removed')      AS removed,
         SUM(status = 'sold')         AS sold,
         COUNT(*)                     AS total
       FROM items`
    );
    const [reports] = await pool.query(
      `SELECT
         SUM(status = 'pending')         AS pending,
         SUM(status = 'resolved_active') AS resolved_active,
         SUM(status = 'resolved_removed') AS resolved_removed,
         COUNT(*)                         AS total
       FROM reports`
    );
    const [last30] = await pool.query(
      `SELECT COUNT(*) AS n FROM items WHERE status = 'published' AND created_at >= (NOW() - INTERVAL 30 DAY)`
    );

    res.json({
      users: users[0],
      items: items[0],
      reports: reports[0],
      items_published_last_30_days: last30[0].n,
    });
  } catch (e) { next(e); }
}

module.exports = { getStats };
