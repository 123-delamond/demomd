'use strict'

const fs = require('fs')
const path = require('path')
const {
  unwrapMessage,
  getMessageText,
  normalizeNumber,
  forwardContentToOwner,
} = require('./messageForwarding')

const STATE_FILE = path.join(__dirname, '..', 'database', 'antiviewonce.json')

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
  const sender = message.pushName || message.key.participant || message.key.remoteJid
  await forwardContentToOwner(
    socket,
    owner,
    content,
    downloadContentFromMessage,
    `View-once message from ${sender}`
  )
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
