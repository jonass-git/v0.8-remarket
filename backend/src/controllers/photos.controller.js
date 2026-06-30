const ItemModel = require('../models/item.model');
const PhotoModel = require('../models/item-photo.model');

async function addPhoto(req, res, next) {
  try {
    const item = await ItemModel.findById(req.params.id);
    if (!item) return res.status(404).json({ error: 'Artículo no encontrado' });
    if (item.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'No tienes permiso para añadir fotos a este artículo' });
    }

    const urls = Array.isArray(req.body.urls) ? req.body.urls : [req.body.url].filter(Boolean);
    if (!urls.length) return res.status(400).json({ error: 'Falta urls[] o url' });

    const current = await PhotoModel.countByItem(item.id);
    const remaining = PhotoModel.MAX_PHOTOS - current;
    if (remaining <= 0) {
      return res.status(400).json({ error: `Máximo ${PhotoModel.MAX_PHOTOS} fotos por artículo` });
    }
    const accepted = urls.slice(0, remaining);
    const rejected = urls.length - accepted.length;

    await PhotoModel.createMany(item.id, accepted);
    res.status(201).json({
      message: rejected ? `Se añadieron ${accepted.length} foto(s); ${rejected} rechazadas por límite` : 'Fotos añadidas',
      added: accepted.length,
      rejected,
    });
  } catch (e) { next(e); }
}

async function removePhoto(req, res, next) {
  try {
    const item = await ItemModel.findById(req.params.id);
    if (!item) return res.status(404).json({ error: 'Artículo no encontrado' });
    if (item.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'No tienes permiso para eliminar fotos de este artículo' });
    }
    const affected = await PhotoModel.remove(req.params.photoId, item.id);
    if (!affected) return res.status(404).json({ error: 'Foto no encontrada' });
    res.json({ message: 'Foto eliminada' });
  } catch (e) { next(e); }
}

module.exports = { addPhoto, removePhoto };
