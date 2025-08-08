module.exports = {
    createChat: 'INSERT INTO chats (title) VALUES ($1) RETURNING *',
    getAllChats: 'SELECT * FROM chats ORDER BY created_at DESC',
    getMessagesByChatId: 'SELECT role, content FROM messages WHERE chat_id = $1 ORDER BY timestamp',
    insertUserMessage: 'INSERT INTO messages (chat_id, role, content) VALUES ($1, $2, $3)',
    insertAssistantMessage: 'INSERT INTO messages (chat_id, role, content) VALUES ($1, $2, $3)',
    updateChatTitle: 'UPDATE chats SET title = $1 WHERE id = $2',
    renameChat: `UPDATE chats SET title = $1 WHERE id = $2`,
    deleteMessagesByChatId: `DELETE FROM messages WHERE chat_id = $1`,
    deleteChatById: `DELETE FROM chats WHERE id = $1`
}


  


 
  