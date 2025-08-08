const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');

router.post('/chat', chatController.createChat);
router.get('/chats', chatController.getAllChats);
router.get('/chat/:chatId', chatController.getChatMessages);
router.get('/chat/:chat_id/message', chatController.sendMessage);
router.post('/chat/:chatId/stop', chatController.stopGeneration);
router.patch('/chats/:chatId/rename', chatController.renameChat);
router.delete('/chat/:chatId', chatController.deleteChat);

module.exports = router;
