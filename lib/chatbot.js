'use strict'

const API_URL = 'https://router.huggingface.co/v1/chat/completions'
const MAX_HISTORY_MESSAGES = 12
const MAX_INPUT_LENGTH = 4000
const MAX_OUTPUT_LENGTH = 4000
const MAX_CONVERSATIONS = 200
const conversations = new Map()

function systemPrompt() {
  const configuredLocation = String(global.location || '').trim() || 'not configured'

  return `You are ricomd, a friendly AI assistant replying in WhatsApp private chats. The bot owner is ricomd, and the bot's configured location is ${configuredLocation}. Be helpful, natural, and concise. If asked for your exact current whereabouts, explain that you only know the configured location and do not have live device-location access. Do not claim to be human or invent personal details about the bot owner.`
}

async function generateReply(chatId, text) {
  const apiKey = process.env.HF_TOKEN
  if (!apiKey) throw new Error('HF_TOKEN is not configured')

  const input = String(text || '').trim().slice(0, MAX_INPUT_LENGTH)
  if (!input) throw new Error('Chatbot requires a text message')

  const history = conversations.get(chatId) || []
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    signal: AbortSignal.timeout(30000),
    body: JSON.stringify({
      model: process.env.HF_MODEL || 'Qwen/Qwen2.5-7B-Instruct:fastest',
      messages: [
        {
          role: 'system',
          content: systemPrompt(),
        },
        ...history,
        { role: 'user', content: input },
      ],
      max_tokens: 400,
    }),
  })
  if (!response.ok) throw new Error(`Hugging Face request failed with HTTP ${response.status}`)

  const data = await response.json()
  const answer = data?.choices?.[0]?.message?.content?.trim()
  if (!answer) throw new Error('Hugging Face returned an empty chatbot response')

  history.push({ role: 'user', content: input }, { role: 'assistant', content: answer })
  if (history.length > MAX_HISTORY_MESSAGES) {
    history.splice(0, history.length - MAX_HISTORY_MESSAGES)
  }
  if (!conversations.has(chatId) && conversations.size >= MAX_CONVERSATIONS) {
    conversations.delete(conversations.keys().next().value)
  }
  conversations.set(chatId, history)

  return answer.slice(0, MAX_OUTPUT_LENGTH)
}

module.exports = { generateReply }
