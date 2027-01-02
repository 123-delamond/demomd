'use strict'

const { forwardContentToOwner, normalizeNumber } = require('./messageForwarding')

const STATUS_JID = 'status@broadcast'

function findContextInfo(content, depth = 0) {
  if (!content || typeof content !== 'object' || depth > 8) return null
  if (content.contextInfo) return content.contextInfo
  for (const value of Object.values(content)) {
    const found = findContextInfo(value, depth + 1)
    if (found) return found
  }
  return null
}

function isOwnerMessage(message, owner) {
  if (message.key?.fromMe) return true
  const sender = message.key?.participant || message.key?.remoteJid || ''
  return normalizeNumber(sender) !== ''
    && normalizeNumber(sender) === normalizeNumber(owner)
}

async function handleCommand(socket, message, normalizedMessage, store, downloadContentFromMessage) {
  const text = String(normalizedMessage?.body || '').trim()
  if (!/^\.save$/i.test(text)) return false

  const owner = global.owner
  if (!owner) throw new Error('Cannot save a status: global.owner is not configured')
  if (!isOwnerMessage(message, owner)) return false

  const contextInfo = findContextInfo(message.message)
  if (!contextInfo) return false

  let statusMessage = contextInfo.remoteJid === STATUS_JID
    ? contextInfo.quotedMessage
    : null

  if (!statusMessage && contextInfo.stanzaId && store?.loadMessage) {
    const stored = await store.loadMessage(STATUS_JID, contextInfo.stanzaId)
    if (stored) statusMessage = stored.message || stored
  }

  if (!statusMessage) {
    if (contextInfo.remoteJid !== STATUS_JID) return false
    await socket.sendMessage(message.key.remoteJid, {
      text: 'I could not retrieve that status. Reply to a status the bot has seen, then send .save again.',
    })
    return true
  }

  const sender = contextInfo.participant || 'your status feed'
  await forwardContentToOwner(
    socket,
    owner,
    statusMessage,
    downloadContentFromMessage,
    `Saved status from ${sender}`
  )
  await socket.sendMessage(message.key.remoteJid, { text: 'Status saved to your inbox.' })
  return true
}

module.exports = { handleCommand, findContextInfo }
