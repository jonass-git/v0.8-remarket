const BrandModel = require('../models/brand.model');

async function getBrands(req, res, next) {
  try { res.json(await BrandModel.findAll()); } catch (e) { next(e); }
}

async function createBrand(req, res, next) {
  try {
    const { name, slug, logo_url } = req.body;
    if (!name || !slug) return res.status(400).json({ error: 'name y slug son obligatorios' });
    const id = await BrandModel.create({ name, slug, logo_url });
    res.status(201).json({ id });
  } catch (e) { next(e); }
}

async function updateBrand(req, res, next) {
  try {
    const { name, slug, logo_url } = req.body;
    const affected = await BrandModel.update(req.params.id, { name, slug, logo_url });
    if (!affected) return res.status(404).json({ error: 'Marca no encontrada' });
    res.json({ message: 'Marca actualizada' });
  } catch (e) { next(e); }
}

async function deleteBrand(req, res, next) {
  try {
    const affected = await BrandModel.remove(req.params.id);
    if (!affected) return res.status(404).json({ error: 'Marca no encontrada' });
    res.json({ message: 'Marca eliminada' });
  } catch (e) { next(e); }
}

module.exports = { getBrands, createBrand, updateBrand, deleteBrand };
