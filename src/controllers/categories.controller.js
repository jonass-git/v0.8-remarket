const CategoryModel = require('../models/category.model');

async function getCategories(req, res, next) {
  try {
    res.json(await CategoryModel.findAll());
  } catch (e) { next(e); }
}

async function getCategoryTree(req, res, next) {
  try {
    res.json(await CategoryModel.findAllTree());
  } catch (e) { next(e); }
}

async function createCategory(req, res, next) {
  try {
    const { name, slug, parent_id } = req.body;
    if (!name || !slug) return res.status(400).json({ error: 'name y slug son obligatorios' });
    const id = await CategoryModel.create({ name, slug, parent_id });
    res.status(201).json({ id });
  } catch (e) { next(e); }
}

async function updateCategory(req, res, next) {
  try {
    const { name, slug, parent_id } = req.body;
    const affected = await CategoryModel.update(req.params.id, { name, slug, parent_id });
    if (!affected) return res.status(404).json({ error: 'Categoría no encontrada' });
    res.json({ message: 'Categoría actualizada' });
  } catch (e) { next(e); }
}

async function deleteCategory(req, res, next) {
  try {
    const affected = await CategoryModel.remove(req.params.id);
    if (!affected) return res.status(404).json({ error: 'Categoría no encontrada' });
    res.json({ message: 'Categoría eliminada' });
  } catch (e) { next(e); }
}

module.exports = { getCategories, getCategoryTree, createCategory, updateCategory, deleteCategory };
