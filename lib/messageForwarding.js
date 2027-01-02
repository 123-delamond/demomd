'use strict'

const MEDIA_TYPES = {
  imageMessage: 'image',
  videoMessage: 'video',
  audioMessage: 'audio',
  documentMessage: 'document',
  stickerMessage: 'sticker',
}

const VIEW_ONCE_WRAPPERS = new Set([
  'viewOnceMessage',
  'viewOnceMessageV2',
  'viewOnceMessageV2Extension',
])

function unwrapMessage(content) {
  let current = content?.message && !content.conversation ? content.message : content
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
    || unwrapped?.textMessage?.text
    || ''
}

function normalizeNumber(value) {
  return String(value || '').replace(/\D/g, '')
}

function ownerJid(owner) {
  const number = normalizeNumber(owner)
  if (!number) throw new Error('Cannot forward a message: global.owner is not configured')
  return `${number}@s.whatsapp.net`
}

async function forwardContentToOwner(socket, owner, content, downloadContentFromMessage, description) {
  const { content: unwrapped } = unwrapMessage(content)
  const mediaEntry = Object.entries(unwrapped || {}).find(([type]) => MEDIA_TYPES[type])
  const destination = ownerJid(owner)

  if (!mediaEntry) {
    const text = getMessageText(unwrapped)
    if (!text) return false
    await socket.sendMessage(destination, { text: `${description}:\n${text}` })
    return true
  }

  if (typeof downloadContentFromMessage !== 'function') {
    throw new Error('Baileys media downloader is unavailable')
  }

  const [messageType, media] = mediaEntry
  const mediaType = MEDIA_TYPES[messageType]
  const stream = await downloadContentFromMessage(media, mediaType)
  const chunks = []
  for await (const chunk of stream) chunks.push(chunk)
  const buffer = Buffer.concat(chunks)
  if (!buffer.length) throw new Error('Downloaded media was empty')

  await socket.sendMessage(destination, {
    text: `${description} (${mediaType})`,
  })

  const outgoing = { [mediaType]: buffer }
  if (media.caption) outgoing.caption = media.caption
  if (media.mimetype) outgoing.mimetype = media.mimetype
  if (media.fileName) outgoing.fileName = media.fileName
  if (media.ptt !== undefined) outgoing.ptt = media.ptt
  await socket.sendMessage(destination, outgoing)
  return true
}

module.exports = {
  MEDIA_TYPES,
  unwrapMessage,
  getMessageText,
  normalizeNumber,
  ownerJid,
  forwardContentToOwner,
}
