const ConversationModel = require('../models/conversation.model');
const MessageModel = require('../models/message.model');
const ItemModel = require('../models/item.model');

async function startConversation(req, res, next) {
  try {
    const { item_id, content } = req.body;
    if (!item_id || !content) return res.status(400).json({ error: 'item_id y content son obligatorios' });

    const item = await ItemModel.findById(item_id);
    if (!item) return res.status(404).json({ error: 'Artículo no encontrado' });

    const buyerId  = req.user.id;
    const sellerId = item.user_id;
    if (buyerId === sellerId) return res.status(400).json({ error: 'No puedes contactarte a ti mismo' });

    const { id: conversationId, created } = await ConversationModel.findOrCreate({
      item_id, buyer_id: buyerId, seller_id: sellerId,
    });
    await MessageModel.create({ conversation_id: conversationId, sender_id: buyerId, content });

    res.status(created ? 201 : 200).json({ conversationId, message: 'Mensaje enviado' });
  } catch (e) { next(e); }
}

async function listConversations(req, res, next) {
  try {
    res.json(await ConversationModel.findByUser(req.user.id));
  } catch (e) { next(e); }
}

async function getMessages(req, res, next) {
  try {
    const conv = await ConversationModel.findById(req.params.id);
    if (!conv) return res.status(404).json({ error: 'Conversación no encontrada' });
    if (!await ConversationModel.isParticipant(conv.id, req.user.id)) {
      return res.status(403).json({ error: 'No eres participante de esta conversación' });
    }
    res.json({ conversation: conv, messages: await MessageModel.findByConversation(conv.id) });
  } catch (e) { next(e); }
}

async function postMessage(req, res, next) {
  try {
    const { content } = req.body;
    if (!content) return res.status(400).json({ error: 'content es obligatorio' });

    const conv = await ConversationModel.findById(req.params.id);
    if (!conv) return res.status(404).json({ error: 'Conversación no encontrada' });
    if (!await ConversationModel.isParticipant(conv.id, req.user.id)) {
      return res.status(403).json({ error: 'No eres participante de esta conversación' });
    }

    await MessageModel.create({ conversation_id: conv.id, sender_id: req.user.id, content });
    res.status(201).json({ message: 'Mensaje enviado' });
  } catch (e) { next(e); }
}

async function markRead(req, res, next) {
  try {
    const conv = await ConversationModel.findById(req.params.id);
    if (!conv) return res.status(404).json({ error: 'Conversación no encontrada' });
    if (!await ConversationModel.isParticipant(conv.id, req.user.id)) {
      return res.status(403).json({ error: 'No eres participante' });
    }
    const affected = await MessageModel.markAsRead(conv.id, req.user.id);
    res.json({ message: 'Marcados como leídos', count: affected });
  } catch (e) { next(e); }
}

module.exports = { startConversation, listConversations, getMessages, postMessage, markRead };
