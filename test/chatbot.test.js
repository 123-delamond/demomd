'use strict'

const assert = require('node:assert/strict')
const { after, test } = require('node:test')
const { generateReply } = require('../lib/chatbot')

const originalFetch = global.fetch
const originalApiKey = process.env.OPENAI_API_KEY
const originalModel = process.env.OPENAI_MODEL
const originalLocation = global.location

after(() => {
  global.fetch = originalFetch
  if (originalApiKey === undefined) delete process.env.OPENAI_API_KEY
  else process.env.OPENAI_API_KEY = originalApiKey
  if (originalModel === undefined) delete process.env.OPENAI_MODEL
  else process.env.OPENAI_MODEL = originalModel
  if (originalLocation === undefined) delete global.location
  else global.location = originalLocation
})

test('generates ricomd replies with configured identity, location, model, and chat history', async () => {
  process.env.OPENAI_API_KEY = 'test-key'
  process.env.OPENAI_MODEL = 'test-model'
  global.location = 'Ghana'

  const requests = []
  global.fetch = async (url, config) => {
    requests.push({ url, config })
    return {
      ok: true,
      json: async () => ({
        choices: [{ message: { content: `reply ${requests.length}` } }],
      }),
    }
  }

  assert.equal(await generateReply('test-chatbot-history', 'Hello'), 'reply 1')
  assert.equal(await generateReply('test-chatbot-history', 'Where are you?'), 'reply 2')

  assert.equal(requests[0].url, 'https://api.openai.com/v1/chat/completions')
  const firstBody = JSON.parse(requests[0].config.body)
  const secondBody = JSON.parse(requests[1].config.body)
  assert.equal(firstBody.model, 'test-model')
  assert.equal(requests[0].config.headers.Authorization, 'Bearer test-key')
  assert.match(firstBody.messages[0].content, /You are ricomd/)
  assert.match(firstBody.messages[0].content, /owner is ricomd/)
  assert.match(firstBody.messages[0].content, /location is Ghana/)
  assert.deepEqual(
    secondBody.messages.slice(1).map(({ role }) => role),
    ['user', 'assistant', 'user'],
  )
})

test('does not make an API call when the OpenAI key is missing', async () => {
  delete process.env.OPENAI_API_KEY
  let called = false
  global.fetch = async () => {
    called = true
    throw new Error('Unexpected OpenAI request')
  }

  await assert.rejects(
    generateReply('test-chatbot-no-key', 'Hello'),
    /OPENAI_API_KEY is not configured/,
  )
  assert.equal(called, false)
})
