const UserModel = require('../models/user.model');

function publicProfile(u) {
  if (!u) return null;
  return {
    id: u.id,
    username: u.username,
    avatar_url: u.avatar_url,
    role: u.role,
    created_at: u.created_at,
  };
}

async function getUsers(req, res, next) {
  try {
    res.json(await UserModel.findAllPublic(req.query));
  } catch (e) { next(e); }
}

async function getUserById(req, res, next) {
  try {
    const u = await UserModel.findById(req.params.id);
    if (!u) return res.status(404).json({ error: 'Usuario no encontrado' });
    res.json(publicProfile(u));
  } catch (e) { next(e); }
}

async function updateUser(req, res, next) {
  try {
    const target = await UserModel.findById(req.params.id);
    if (!target) return res.status(404).json({ error: 'Usuario no encontrado' });

    const isSelf = target.id === req.user.id;
    const isAdmin = req.user.role === 'admin';
    if (!isSelf && !isAdmin) return res.status(403).json({ error: 'No autorizado' });

    const allowed = isAdmin
      ? { username: req.body.username, email: req.body.email, avatar_url: req.body.avatar_url }
      : { username: req.body.username, email: req.body.email, avatar_url: req.body.avatar_url };

    await UserModel.update(req.params.id, allowed);
    res.json({ message: 'Usuario actualizado' });
  } catch (e) { next(e); }
}

async function updateUserRole(req, res, next) {
  try {
    const affected = await UserModel.updateRole(req.params.id, req.body.role);
    if (!affected) return res.status(400).json({ error: 'Rol inválido o usuario no encontrado' });
    res.json({ message: 'Rol actualizado' });
  } catch (e) { next(e); }
}

async function updateUserStatus(req, res, next) {
  try {
    const affected = await UserModel.updateStatus(req.params.id, req.body.status);
    if (!affected) return res.status(400).json({ error: 'Estado inválido o usuario no encontrado' });
    res.json({ message: 'Estado actualizado' });
  } catch (e) { next(e); }
}

async function deleteUser(req, res, next) {
  try {
    const target = await UserModel.findById(req.params.id);
    if (!target) return res.status(404).json({ error: 'Usuario no encontrado' });

    const isSelf = target.id === req.user.id;
    const isAdmin = req.user.role === 'admin';
    if (!isSelf && !isAdmin) return res.status(403).json({ error: 'No autorizado' });

    await UserModel.updateStatus(req.params.id, 'deleted');
    res.json({ message: 'Cuenta marcada como eliminada' });
  } catch (e) { next(e); }
}

module.exports = { getUsers, getUserById, updateUser, updateUserRole, updateUserStatus, deleteUser };
