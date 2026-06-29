const ItemModel = require('../models/item.model');
const ReportModel = require('../models/report.model');

async function createReport(req, res, next) {
  try {
    const { item_id, reason } = req.body;
    if (!item_id || !reason) return res.status(400).json({ error: 'item_id y reason son obligatorios' });

    const item = await ItemModel.findById(item_id);
    if (!item) return res.status(404).json({ error: 'Artículo no encontrado' });
    if (item.user_id === req.user.id) return res.status(400).json({ error: 'No puedes reportar tu propio artículo' });

    await ReportModel.create({ item_id, reporter_id: req.user.id, reason });
    await ItemModel.updateStatus(item_id, 'under_review');

    res.status(201).json({ message: 'Reporte enviado. El artículo pasa a revisión.' });
  } catch (e) { next(e); }
}

async function listPending(req, res, next) {
  try {
    res.json(await ReportModel.findAllPending());
  } catch (e) { next(e); }
}

async function getReport(req, res, next) {
  try {
    const report = await ReportModel.findById(req.params.id);
    if (!report) return res.status(404).json({ error: 'Reporte no encontrado' });
    res.json(report);
  } catch (e) { next(e); }
}

async function resolveReport(req, res, next) {
  try {
    const { decision, note } = req.body;
    if (!['resolved_active', 'resolved_removed'].includes(decision)) {
      return res.status(400).json({ error: "decision debe ser 'resolved_active' o 'resolved_removed'" });
    }
    const ok = await ReportModel.resolve(req.params.id, {
      moderator_id: req.user.id,
      decision,
      note,
    });
    if (!ok) return res.status(409).json({ error: 'El reporte ya estaba resuelto o no existe' });
    res.json({ message: 'Reporte resuelto' });
  } catch (e) { next(e); }
}

module.exports = { createReport, listPending, getReport, resolveReport };
