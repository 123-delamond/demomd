// Rico md — setting/config.js
// Ye file tumhari apni hai — naam, number, channel yahan se badlo.
// Database band hai: bot local files se chalta hai, koi MongoDB nahi chahiye.
const fs = require('fs')

global.owner = "233542064228" // owner ka number, country code ke saath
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

// Database OFF — bina database ke chalega, sessions/settings local disk par.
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
  wait: "⏳ Rico md soch raha hai...",
  success: "✔️ Done — Rico md",
  on: "✔️ Rico md ACTIVE",
  off: "❌ OFF",
  query: { text: "Text kahan hai?", link: "Link kahan hai?" },
  error: { fitur: "Sorry, is feature me error aaya. Dobara try karo ya owner se rabta karo." },
  only: {
    group: "Sorry, ye feature sirf group me chalti hai.",
    private: "Sorry, ye feature sirf private chat me chalti hai.",
    owner: "Aap owner nahi hain, is liye ye command use nahi kar sakte. Ye command sirf Rico md ke owner ke liye hai.",
    premium: "👑 Ye premium command hai — premium lene ke liye owner se rabta karein.",
    admin: "Sorry, ye feature sirf group admins ke liye hai.",
    badmin: "Pehle bot ko group admin banao.",
  }
}

let file = require.resolve(__filename)
fs.watchFile(file, () => {
  fs.unwatchFile(file)
  console.log('\x1b[0;32m' + __filename + ' \x1b[1;32mupdated!\x1b[0m')
  delete require.cache[file]
  require(file)
})
