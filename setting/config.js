// Rico md — setting/config.js
// This is your configuration file — change the name, number, and channel here.
// The database is disabled: the bot runs from local files and does not need MongoDB.
const fs = require('fs')

global.owner = "233542064228" // Owner's number, including the country code
global.OWNER_NAME = "Rico"
global.BOT_NAME = "Rico md"
global.botName = "Rico md"
global.botname = "Rico md"
global.creatorName = "Rico"
global.author = "Rico"
global.footer = "Rico md"
global.version = "V1"
global.location = "Ghana"

global.logo = "https://i.postimg.cc/2yjJvPwd/IMG-20261224-WA0006.jpg"
global.banner = "https://i.postimg.cc/2yjJvPwd/IMG-20261224-WA0006.jpg"
global.menuImages = ["https://i.postimg.cc/2yjJvPwd/IMG-20261224-WA0006.jpg"]
global.channelJid = "120363432260704463@newsletter"
global.channelName = "Rico md"

// Database OFF — the bot runs without a database; sessions and settings are stored locally.
global.database = false
global.mongoUri = ""

global.prefa = ['.', '!', '#', '/', '@']
global.xprefix = '.'
global.status = false // false = self mode, true = public mode

global.link = "https://whatsapp.com/channel/0029VbEaSZ1It5rrZ1XVy90h"
global.wagc = "https://whatsapp.com/channel/0029VbEaSZ1It5rrZ1XVy90h"
global.thumbnail = "https://i.postimg.cc/2yjJvPwd/IMG-20261224-WA0006.jpg"
global.packname = "Rico md stickers"
global.themeemoji = "🔥"

global.autoRecording = false
global.autoTyping = false
global.autorecordtype = false
global.autoread = false
global.autobio = true
global.autoswview = false

global.mess = {
  wait: "⏳ Rico md is thinking...",
  success: "✔️ Done — Rico md",
  on: "✔️ Rico md ACTIVE",
  off: "❌ OFF",
  query: { text: "Where is the text?", link: "Where is the link?" },
  error: { fitur: "Sorry, this feature encountered an error. Please try again or contact the owner." },
  only: {
    group: "Sorry, this feature is only available in groups.",
    private: "Sorry, this feature is only available in private chats.",
    owner: "You are not the owner, so you cannot use this command. It is reserved for the Rico md owner.",
    premium: "👑 This is a premium command. Contact the owner to get premium access.",
    admin: "Sorry, this feature is only available to group admins.",
    badmin: "Please make the bot a group admin first.",
  }
}

let file = require.resolve(__filename)
fs.watchFile(file, () => {
  fs.unwatchFile(file)
  console.log('\x1b[0;32m' + __filename + ' \x1b[1;32mupdated!\x1b[0m')
  delete require.cache[file]
  require(file)
})
