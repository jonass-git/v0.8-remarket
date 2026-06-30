const ItemModel = require('../models/item.model');

async function getItems(req, res, next) {
  try {
    const result = await ItemModel.findAll(req.query);
    res.json(result);
  } catch (error) { next(error); }
}

async function getItem(req, res, next) {
  try {
    const item = await ItemModel.findById(req.params.id);
    if (!item) return res.status(404).json({ error: 'Artículo no encontrado' });
    res.json(item);
  } catch (error) { next(error); }
}

async function getUserItems(req, res, next) {
  try {
    const result = await ItemModel.findAll({ userId: req.params.id });
    res.json(result);
  } catch (error) { next(error); }
}

async function createItem(req, res, next) {
  try {
    const {
      category_id, brand_id, title, model, description, specs, price, item_condition, status,
      location, latitude, longitude,
    } = req.body;

    if (!category_id || !title || !price || !item_condition) {
      return res.status(400).json({ error: 'category_id, title, price e item_condition son obligatorios' });
    }

    const categoryOk = await ItemModel.categoryExists(category_id);
    if (!categoryOk) return res.status(400).json({ error: 'La categoría indicada no existe' });

    if (brand_id) {
      const brandOk = await ItemModel.brandExists(brand_id);
      if (!brandOk) return res.status(400).json({ error: 'La marca indicada no existe' });
    }

    const id = await ItemModel.create({
      user_id: req.user.id,
      category_id, brand_id, title, model, description, specs, price, item_condition, status,
      location, latitude, longitude,
    });

    res.status(201).json({ id });
  } catch (error) { next(error); }
}

async function updateItem(req, res, next) {
  try {
    const item = await ItemModel.findById(req.params.id);
    if (!item) return res.status(404).json({ error: 'Artículo no encontrado' });

    if (item.user_id !== req.user.id && req.user.role !== 'admin') {
      const err = new Error('No tienes permiso para editar este artículo');
      err.status = 403;
      return next(err);
    }

    const {
      category_id, brand_id, title, model, description, specs, price, item_condition, status,
      location, latitude, longitude,
    } = req.body;

    if (!category_id || !title || !price || !item_condition) {
      return res.status(400).json({ error: 'category_id, title, price e item_condition son obligatorios' });
    }

    const categoryOk = await ItemModel.categoryExists(category_id);
    if (!categoryOk) return res.status(400).json({ error: 'La categoría indicada no existe' });

    if (brand_id) {
      const brandOk = await ItemModel.brandExists(brand_id);
      if (!brandOk) return res.status(400).json({ error: 'La marca indicada no existe' });
    }

    await ItemModel.update(req.params.id, {
      category_id, brand_id, title, model, description, specs, price, item_condition, status,
      location, latitude, longitude,
    });
    res.json({ message: 'Artículo actualizado correctamente' });
  } catch (error) { next(error); }
}

async function deleteItem(req, res, next) {
  try {
    const item = await ItemModel.findById(req.params.id);
    if (!item) return res.status(404).json({ error: 'Artículo no encontrado' });

    if (item.user_id !== req.user.id && req.user.role !== 'admin') {
      const err = new Error('No tienes permiso para eliminar este artículo');
      err.status = 403;
      return next(err);
    }

    await ItemModel.remove(req.params.id);
    res.json({ message: 'Artículo eliminado correctamente' });
  } catch (error) { next(error); }
}

async function sellItem(req, res, next) {
  try {
    const item = await ItemModel.findById(req.params.id);
    if (!item) return res.status(404).json({ error: 'Artículo no encontrado' });

    if (item.user_id !== req.user.id) {
      const err = new Error('No tienes permiso para realizar esta acción');
      err.status = 403;
      return next(err);
    }

    if (item.status !== 'published') {
      return res.status(400).json({ error: 'Solo se pueden marcar como vendidos los artículos publicados' });
    }

    await ItemModel.updateStatus(req.params.id, 'sold');
    res.json({ message: 'Artículo marcado como vendido' });
  } catch (error) { next(error); }
}

module.exports = { getItems, getItem, getUserItems, createItem, updateItem, deleteItem, sellItem };
