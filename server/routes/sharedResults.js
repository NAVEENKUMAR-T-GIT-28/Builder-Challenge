const express        = require('express')
const mongoose       = require('mongoose')
const SharedResult   = require('../models/SharedResult')
const Session        = require('../models/Session')
const authMiddleware = require('../middleware/authMiddleware')
const asyncHandler   = require('../utils/asyncHandler')
const logger         = require('../utils/logger')
const { buildSessionResults } = require('../services/resultService')

const router = express.Router()

// ─────────────────────────────────────────────────────────────────
// POST /api/shared-results/:sessionId  — create or reactivate share
// Authenticated. Only the session's host can share.
// ─────────────────────────────────────────────────────────────────
router.post('/:sessionId', authMiddleware, asyncHandler(async (req, res) => {
  const { sessionId } = req.params

  // Validate ObjectId format
  if (!mongoose.Types.ObjectId.isValid(sessionId)) {
    return res.status(400).json({ error: 'Invalid session ID' })
  }

  const session = await Session.findById(sessionId).select('hostId status').lean()

  if (!session) {
    return res.status(404).json({ error: 'Session not found' })
  }

  if (session.hostId.toString() !== req.user.id) {
    return res.status(403).json({ error: 'Forbidden' })
  }

  if (session.status !== 'ended') {
    return res.status(400).json({ error: 'Only completed sessions can be shared.' })
  }

  // Find existing or create new
  let share = await SharedResult.findOne({ sessionId })

  if (share) {
    // Reactivate if previously unshared
    if (!share.isActive) {
      share.isActive = true
      await share.save()
    }
  } else {
    share = await SharedResult.create({
      sessionId,
      createdBy: req.user.id,
    })
  }

  res.json({
    share: {
      id:       share._id,
      isActive: share.isActive,
    },
  })
}))

// ─────────────────────────────────────────────────────────────────
// GET /api/shared-results/:sharedResultId  — public, no auth
// Anyone can view shared results using the SharedResult _id.
// ─────────────────────────────────────────────────────────────────
router.get('/:sharedResultId', asyncHandler(async (req, res) => {
  const { sharedResultId } = req.params

  if (!mongoose.Types.ObjectId.isValid(sharedResultId)) {
    return res.status(404).json({ error: 'Shared results not found.' })
  }

  const share = await SharedResult.findById(sharedResultId).lean()

  if (!share) {
    return res.status(404).json({ error: 'Shared results not found.' })
  }

  if (!share.isActive) {
    return res.status(404).json({ error: 'These results are no longer publicly available.' })
  }

  const session = await Session.findById(share.sessionId)
    .populate('quizId')
    .lean()

  if (!session) {
    return res.status(404).json({ error: 'These results are no longer available.' })
  }

  const quiz = session.quizId
  if (!quiz) {
    return res.status(404).json({ error: 'These results are no longer available.' })
  }

  const { leaderboard, questionStats } = buildSessionResults(session, quiz)

  // Return public-safe data only
  res.json({
    session: {
      quizTitle:    quiz.title,
      totalPlayers: session.players.length,
      startedAt:    session.startedAt,
      endedAt:      session.endedAt,
      roomCode:     session.roomCode,
      status:       session.status,
    },
    leaderboard,
    questionStats,
    sharedAt: share.createdAt,
  })
}))

// ─────────────────────────────────────────────────────────────────
// DELETE /api/shared-results/:sessionId  — unshare (set isActive: false)
// Authenticated. Only the session's host can unshare.
// ─────────────────────────────────────────────────────────────────
router.delete('/:sessionId', authMiddleware, asyncHandler(async (req, res) => {
  const { sessionId } = req.params

  if (!mongoose.Types.ObjectId.isValid(sessionId)) {
    return res.status(400).json({ error: 'Invalid session ID' })
  }

  const session = await Session.findById(sessionId).select('hostId').lean()

  if (!session) {
    return res.status(404).json({ error: 'Session not found' })
  }

  if (session.hostId.toString() !== req.user.id) {
    return res.status(403).json({ error: 'Forbidden' })
  }

  const share = await SharedResult.findOne({ sessionId })

  if (!share) {
    return res.status(404).json({ error: 'No shared result found for this session' })
  }

  share.isActive = false
  await share.save()

  res.json({ message: 'Results unshared successfully' })
}))

module.exports = router
