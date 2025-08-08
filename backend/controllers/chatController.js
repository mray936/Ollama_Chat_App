const db = require('../db/index');
const queries = require('../db/query');
const { streamOllamaResponse, abortControllers } = require('../services/ollamaService');

exports.createChat = async (req, res) => {
  const result = await db.query(queries.createChat, ['New Chat']);
  res.json(result.rows[0]);
};

exports.getAllChats = async (req, res) => {
  const result = await db.query(queries.getAllChats);
  res.json(result.rows);
};

exports.getChatMessages = async (req, res) => {
  const { chatId } = req.params;
  const messages = await db.query(queries.getMessagesByChatId, [chatId]);
  res.json({ messages: messages.rows });
};

exports.sendMessage = async (req, res) => {
  const { chat_id } = req.params;
  // const { content } = req.body;
  const { prompt } = req.query;

  const chatExists = await db.query('SELECT 1 FROM chats WHERE id = $1', [chat_id]);
if (chatExists.rowCount === 0) {
  return res.status(400).json({ error: 'Chat does not exist' });
}

  await db.query(queries.insertUserMessage, [chat_id, 'user', prompt]);

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  let assistantReply = '';
  const onToken = async (token) => {
    assistantReply += token;
    res.write(token);
  };

  const onComplete = async () => {
    await db.query(queries.insertAssistantMessage, [chat_id, 'assistant', assistantReply]);

    if (assistantReply && assistantReply.length < 60) {
      await db.query(queries.updateChatTitle, [assistantReply.slice(0, 50), chat_id]);
    }

    res.write('[DONE]');
    res.end();
  };

  // await streamOllamaResponse(prompt, onToken, onComplete, chat_id);
  try {
    await streamOllamaResponse(
      prompt,
      async (token) => {
        res.write(`data: ${token}\n\n`);
      },
      () => {
        res.write(`data: [DONE]\n\n`);
        res.end();
      },
      chat_id
    );
  } catch (err) {
    console.error('Error in sendMessage:', err);
    res.write(`data: [ERROR] ${err.message}\n\n`);
    res.end();
  }
};

exports.stopGeneration = async (req, res) => {
  const { chatId } = req.params;
  if (abortControllers[chatId]) {
    abortControllers[chatId].abort();
    delete abortControllers[chatId];
  }
  res.json({ status: 'stopped' });
};

// Rename a chat
exports.renameChat = async (req, res) => {
  const { chatId } = req.params;
  const { title } = req.body;

  if (!title || title.trim() === '') {
    return res.status(400).json({ error: 'Title is required' });
  }

  try {
    await db.query(queries.renameChat, [title, chatId]);
    res.json({ success: true, message: 'Chat renamed successfully' });
  } catch (error) {
    console.error('Rename Chat Error:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

// Delete a chat and its messages
exports.deleteChat = async (req, res) => {
  const { chatId } = req.params;

  try {
    
    await db.query(queries.deleteMessagesByChatId, [chatId]);
    await db.query(queries.deleteChatById, [chatId]);

    res.json({ success: true, message: 'Chat deleted successfully' });
  } catch (error) {
    console.error('Delete Chat Error:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};
