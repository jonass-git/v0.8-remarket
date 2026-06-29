const FavoriteModel = require('../models/favorite.model');
const ItemModel = require('../models/item.model');

async function listFavorites(req, res, next) {
  try {
    res.json(await FavoriteModel.findByUser(req.user.id));
  } catch (e) { next(e); }
}

async function addFavorite(req, res, next) {
  try {
    const itemId = +req.body.item_id;
    if (!itemId) return res.status(400).json({ error: 'item_id es obligatorio' });

    const item = await ItemModel.findById(itemId);
    if (!item) return res.status(404).json({ error: 'Artículo no encontrado' });

    if (await FavoriteModel.has(req.user.id, itemId)) {
      return res.json({ message: 'Ya estaba en favoritos' });
    }
    await FavoriteModel.add(req.user.id, itemId);
    res.status(201).json({ message: 'Añadido a favoritos' });
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') return res.json({ message: 'Ya estaba en favoritos' });
    next(e);
  }
}

async function removeFavorite(req, res, next) {
  try {
    const itemId = +req.params.itemId;
    await FavoriteModel.remove(req.user.id, itemId);
    res.json({ message: 'Eliminado de favoritos' });
  } catch (e) { next(e); }
}

module.exports = { listFavorites, addFavorite, removeFavorite };
