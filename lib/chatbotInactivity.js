'use strict'

const INACTIVITY_MS = 5 * 60 * 1000
const lastOwnerActivity = new Map()

function recordOwnerActivity(sessionId, timestamp = Date.now()) {
  lastOwnerActivity.set(sessionId, timestamp)
}

function isOwnerInactive(sessionId, timestamp = Date.now()) {
  const lastActivity = lastOwnerActivity.get(sessionId)
  if (lastActivity === undefined) {
    recordOwnerActivity(sessionId, timestamp)
    return false
  }

  return timestamp - lastActivity >= INACTIVITY_MS
}

module.exports = { isOwnerInactive, recordOwnerActivity }
