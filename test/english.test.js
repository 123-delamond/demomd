'use strict'

const assert = require('node:assert/strict')
const { test } = require('node:test')
const translateBotText = require('../lib/english')

test('translates common bot status and error phrases to English', () => {
  assert.equal(
    translateBotText('Koi status reply nahi mila.'),
    'No status reply found.',
  )
  assert.equal(
    translateBotText('Dobara try karo.'),
    'Please try again.',
  )
})

test('leaves English and command text unchanged', () => {
  assert.equal(translateBotText('Chatbot is ON.'), 'Chatbot is ON.')
  assert.equal(translateBotText('.chatbot on'), '.chatbot on')
  assert.equal(translateBotText(''), '')
})
