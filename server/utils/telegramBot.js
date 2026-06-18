const TelegramBot = require('node-telegram-bot-api');
require('dotenv').config();

const token = process.env.TELEGRAM_BOT_TOKEN;
let bot = null;

if (token) {
  bot = new TelegramBot(token, { polling: false }); 
} else {
  console.warn('TELEGRAM_BOT_TOKEN is not set. Telegram notifications will be disabled.');
}

const sendTargetedNotification = async (chatId, message) => {
  if (!chatId) {
    console.warn('Cannot send Telegram message: Missing chatId');
    return;
  }
  
  if (bot) {
    try {
      await bot.sendMessage(chatId, message);
      console.log(`Telegram notification sent to ${chatId}: ${message}`);
    } catch (error) {
      console.error(`Error sending Telegram message to ${chatId}:`, error.message);
    }
  } else {
    console.log(`[Mock Telegram -> ${chatId}] ${message}`);
  }
};

module.exports = {
  bot,
  sendTargetedNotification
};
