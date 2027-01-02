'use strict'

const fs = require('fs')
const path = require('path')

const STATE_FILE = path.join(__dirname, '..', 'database', 'antiviewonce.json')
const VIEW_ONCE_WRAPPERS = new Set([
  'viewOnceMessage',
  'viewOnceMessageV2',
  'viewOnceMessageV2Extension',
])
const MEDIA_TYPES = {
  imageMessage: 'image',
  videoMessage: 'video',
  audioMessage: 'audio',
  documentMessage: 'document',
  stickerMessage: 'sticker',
}

function readEnabled() {
  try {
    const state = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'))
    if (typeof state.enabled !== 'boolean') {
      throw new Error('Invalid antiviewonce state: "enabled" must be a boolean')
    }
    return state.enabled
  } catch (error) {
    if (error.code === 'ENOENT') return false
    throw error
  }
}

function writeEnabled(enabled) {
  fs.mkdirSync(path.dirname(STATE_FILE), { recursive: true })
  const temporaryFile = `${STATE_FILE}.${process.pid}.tmp`
  fs.writeFileSync(temporaryFile, JSON.stringify({ enabled }, null, 2))
  fs.renameSync(temporaryFile, STATE_FILE)
}

function unwrapMessage(content) {
  let current = content
  let isViewOnce = false

  while (current && typeof current === 'object') {
    if (Object.values(MEDIA_TYPES).some((type) => current[`${type}Message`]?.viewOnce)) {
      isViewOnce = true
    }
    const wrapper = Object.keys(current).find((key) =>
      key === 'ephemeralMessage' || VIEW_ONCE_WRAPPERS.has(key)
    )
    if (!wrapper) break
    if (VIEW_ONCE_WRAPPERS.has(wrapper)) isViewOnce = true
    current = current[wrapper]?.message
  }

  return { content: current, isViewOnce }
}

function getMessageText(content) {
  const { content: unwrapped } = unwrapMessage(content)
  return unwrapped?.conversation
    || unwrapped?.extendedTextMessage?.text
    || unwrapped?.imageMessage?.caption
    || unwrapped?.videoMessage?.caption
    || unwrapped?.documentMessage?.caption
    || ''
}

function normalizeNumber(value) {
  return String(value || '').replace(/\D/g, '')
}

function isOwnerMessage(message, owner) {
  if (message.key?.fromMe) return true
  const sender = message.key?.participant || message.key?.remoteJid || ''
  return normalizeNumber(sender) !== ''
    && normalizeNumber(sender) === normalizeNumber(owner)
}

async function handleCommand(socket, message, text, owner) {
  const match = text.trim().match(/^\.antiviewonce(?:\s+(on|off))?$/i)
  if (!match || !isOwnerMessage(message, owner)) return false

  if (match[1]) writeEnabled(match[1].toLowerCase() === 'on')
  const enabled = readEnabled()
  const status = enabled
    ? 'ON - received view-once messages will be forwarded to your inbox.'
    : 'OFF - view-once forwarding is disabled.'

  await socket.sendMessage(message.key.remoteJid, {
    text: `Antiviewonce is ${status}\nUsage: .antiviewonce on|off`,
  })
  return true
}

async function forwardViewOnce(socket, message, content, downloadContentFromMessage, owner) {
  const mediaEntry = Object.entries(content || {}).find(([type]) => MEDIA_TYPES[type])
  if (!mediaEntry) {
    const text = getMessageText(message.message)
    if (text) {
      await socket.sendMessage(`${normalizeNumber(owner)}@s.whatsapp.net`, {
        text: `View-once message from ${message.pushName || message.key.remoteJid}:\n${text}`,
      })
    }
    return
  }

  const [messageType, media] = mediaEntry
  const mediaType = MEDIA_TYPES[messageType]
  const stream = await downloadContentFromMessage(media, mediaType)
  const chunks = []
  for await (const chunk of stream) chunks.push(chunk)
  const buffer = Buffer.concat(chunks)
  if (!buffer.length) throw new Error('Downloaded view-once media was empty')

  const sender = message.pushName || message.key.participant || message.key.remoteJid
  await socket.sendMessage(`${normalizeNumber(owner)}@s.whatsapp.net`, {
    text: `View-once ${mediaType} from ${sender}`,
  })

  const outgoing = { [mediaType]: buffer }
  if (media.caption) outgoing.caption = media.caption
  if (media.mimetype) outgoing.mimetype = media.mimetype
  if (media.fileName) outgoing.fileName = media.fileName
  if (media.ptt !== undefined) outgoing.ptt = media.ptt
  await socket.sendMessage(`${normalizeNumber(owner)}@s.whatsapp.net`, outgoing)
}

async function handle(socket, message, normalizedMessage, downloadContentFromMessage) {
  const owner = global.owner
  if (!owner) throw new Error('Cannot use antiviewonce: global.owner is not configured')

  const text = normalizedMessage?.body || getMessageText(message.message)
  if (await handleCommand(socket, message, text, owner)) return true

  if (!readEnabled() || message.key?.fromMe || message.key?.remoteJid === 'status@broadcast') {
    return false
  }

  const { content, isViewOnce } = unwrapMessage(message.message)
  if (!isViewOnce) return false
  if (typeof downloadContentFromMessage !== 'function') {
    throw new Error('Baileys media downloader is unavailable')
  }

  await forwardViewOnce(socket, message, content, downloadContentFromMessage, owner)
  return false
}

module.exports = { handle, getMessageText, unwrapMessage, readEnabled, writeEnabled }
