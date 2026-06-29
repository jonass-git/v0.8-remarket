const ValuationModel = require('../models/valuation.model');
const ItemModel = require('../models/item.model');

async function createValuation(req, res, next) {
  try {
    const { item_id, score, comment } = req.body;
    if (!item_id || !score) return res.status(400).json({ error: 'item_id y score son obligatorios' });
    if (score < 1 || score > 5) return res.status(400).json({ error: 'score debe estar entre 1 y 5' });

    const item = await ItemModel.findById(item_id);
    if (!item) return res.status(404).json({ error: 'Artículo no encontrado' });

    if (item.user_id === req.user.id) {
      return res.status(400).json({ error: 'No puedes valorarte a ti mismo' });
    }

    const id = await ValuationModel.create({
      reviewer_id: req.user.id,
      reviewed_id: item.user_id,
      item_id,
      score,
      comment,
    });
    res.status(201).json({ id, message: 'Valoración registrada' });
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Ya valoraste este artículo' });
    next(e);
  }
}

async function listUserValuations(req, res, next) {
  try {
    const list = await ValuationModel.findByUser(req.params.id);
    const summary = await ValuationModel.summaryForUser(req.params.id);
    res.json({ summary, results: list });
  } catch (e) { next(e); }
}

module.exports = { createValuation, listUserValuations };
