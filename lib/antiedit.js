'use strict'

const fs = require('fs')
const path = require('path')
const crypto = require('crypto')
const { forwardContentToOwner, normalizeNumber } = require('./messageForwarding')

const STATE_FILE = path.join(__dirname, '..', 'database', 'antiedit.json')
const forwardedEdits = new Set()

function readEnabled() {
  try {
    const state = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'))
    if (typeof state.enabled !== 'boolean') {
      throw new Error('Invalid antiedit state: "enabled" must be a boolean')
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
  const match = text.trim().match(/^\.antiedit(?:\s+(on|off))?$/i)
  if (!match) return false
  if (!isOwnerMessage(message, owner)) {
    await socket.sendMessage(message.key.remoteJid, {
      text: 'Only the bot owner can change the antiedit setting.',
    })
    return true
  }

  if (match[1]) writeEnabled(match[1].toLowerCase() === 'on')
  const status = readEnabled()
    ? 'ON - received edited messages will be forwarded to your inbox.'
    : 'OFF - edit forwarding is disabled.'
  await socket.sendMessage(message.key.remoteJid, {
    text: `Antiedit is ${status}\nUsage: .antiedit on|off`,
  })
  return true
}

function getEditedContent(update) {
  const protocolMessage = update?.update?.message?.protocolMessage
    || update?.update?.protocolMessage
    || update?.message?.protocolMessage
  const editedMessage = protocolMessage?.editedMessage
  if (!editedMessage) return null
  return editedMessage.message || editedMessage
}

async function forwardEdit(socket, update, content, downloadContentFromMessage, owner) {
  const identity = `${update.key?.remoteJid || ''}:${update.key?.id || ''}:${crypto
    .createHash('sha256')
    .update(JSON.stringify(content))
    .digest('hex')}`
  if (forwardedEdits.has(identity)) return true
  if (forwardedEdits.size >= 500) forwardedEdits.delete(forwardedEdits.values().next().value)

  const sender = update.key?.participant || update.key?.remoteJid || 'unknown sender'
  await forwardContentToOwner(
    socket,
    owner,
    content,
    downloadContentFromMessage,
    `Edited message from ${sender}`
  )
  forwardedEdits.add(identity)
  return true
}

async function handleUpdates(socket, updates, downloadContentFromMessage) {
  if (!readEnabled()) return
  const owner = global.owner
  if (!owner) throw new Error('Cannot use antiedit: global.owner is not configured')

  for (const update of updates || []) {
    if (update?.key?.fromMe) continue
    const content = getEditedContent(update)
    if (!content) continue
    await forwardEdit(socket, update, content, downloadContentFromMessage, owner)
  }
}

async function handleIncoming(socket, message, downloadContentFromMessage) {
  if (!readEnabled() || message.key?.fromMe) return false
  const owner = global.owner
  if (!owner) throw new Error('Cannot use antiedit: global.owner is not configured')
  const content = getEditedContent({ message: message.message })
  if (!content) return false
  return forwardEdit(socket, message, content, downloadContentFromMessage, owner)
}

module.exports = { handleCommand, handleUpdates, handleIncoming, readEnabled, writeEnabled }
