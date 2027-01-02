'use strict'

const assert = require('node:assert/strict')
const { test } = require('node:test')
const { isOwnerInactive, recordOwnerActivity } = require('../lib/chatbotInactivity')

test('waits five minutes after the paired account owner last sends a message', () => {
  const session = 'inactivity-test-session'
  recordOwnerActivity(session, 1000)

  assert.equal(isOwnerInactive(session, 1000 + 5 * 60 * 1000 - 1), false)
  assert.equal(isOwnerInactive(session, 1000 + 5 * 60 * 1000), true)
})

test('tracks owner activity independently for each paired session', () => {
  const firstSession = 'inactivity-session-one'
  const secondSession = 'inactivity-session-two'
  recordOwnerActivity(firstSession, 1000)
  recordOwnerActivity(secondSession, 10_000)

  assert.equal(isOwnerInactive(firstSession, 1000 + 5 * 60 * 1000), true)
  assert.equal(isOwnerInactive(secondSession, 10_000 + 5 * 60 * 1000 - 1), false)
})

test('a new message from the paired account restarts the inactivity timer', () => {
  const session = 'inactivity-reset-session'
  recordOwnerActivity(session, 1000)
  recordOwnerActivity(session, 1000 + 4 * 60 * 1000)

  assert.equal(isOwnerInactive(session, 1000 + 5 * 60 * 1000), false)
  assert.equal(isOwnerInactive(session, 1000 + 9 * 60 * 1000), true)
})

test('starts a fresh five-minute waiting period when a session has no activity yet', () => {
  const session = 'inactivity-new-session'

  assert.equal(isOwnerInactive(session, 20_000), false)
  assert.equal(isOwnerInactive(session, 20_000 + 5 * 60 * 1000 - 1), false)
  assert.equal(isOwnerInactive(session, 20_000 + 5 * 60 * 1000), true)
})
