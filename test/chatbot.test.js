'use strict'

const assert = require('node:assert/strict')
const { after, test } = require('node:test')
const { generateReply } = require('../lib/chatbot')

const originalFetch = global.fetch
const originalToken = process.env.HF_TOKEN
const originalModel = process.env.HF_MODEL
const originalLocation = global.location

after(() => {
  global.fetch = originalFetch
  if (originalToken === undefined) delete process.env.HF_TOKEN
  else process.env.HF_TOKEN = originalToken
  if (originalModel === undefined) delete process.env.HF_MODEL
  else process.env.HF_MODEL = originalModel
  if (originalLocation === undefined) delete global.location
  else global.location = originalLocation
})

test('generates ricomd replies with configured identity, location, model, and chat history', async () => {
  process.env.HF_TOKEN = 'test-token'
  process.env.HF_MODEL = 'test-model'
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

  assert.equal(requests[0].url, 'https://router.huggingface.co/v1/chat/completions')
  const firstBody = JSON.parse(requests[0].config.body)
  const secondBody = JSON.parse(requests[1].config.body)
  assert.equal(firstBody.model, 'test-model')
  assert.equal(requests[0].config.headers.Authorization, 'Bearer test-token')
  assert.match(firstBody.messages[0].content, /You are ricomd/)
  assert.match(firstBody.messages[0].content, /owner is ricomd/)
  assert.match(firstBody.messages[0].content, /location is Ghana/)
  assert.deepEqual(
    secondBody.messages.slice(1).map(({ role }) => role),
    ['user', 'assistant', 'user'],
  )
})

test('does not make an API call when the Hugging Face token is missing', async () => {
  delete process.env.HF_TOKEN
  let called = false
  global.fetch = async () => {
    called = true
    throw new Error('Unexpected Hugging Face request')
  }

  await assert.rejects(
    generateReply('test-chatbot-no-key', 'Hello'),
    /HF_TOKEN is not configured/,
  )
  assert.equal(called, false)
})
