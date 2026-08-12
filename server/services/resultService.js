// server/services/resultService.js
//
// Shared result-calculation logic used by both the private
// GET /api/session/:sessionId/results endpoint and the public
// GET /api/shared-results/:sharedResultId endpoint.

/**
 * Build leaderboard + per-question stats from a populated session.
 *
 * @param {Object} session  – lean Mongoose Session document (with players, voteSnapshots)
 * @param {Object} quiz     – the Quiz sub-document (with questions array)
 * @returns {{ leaderboard: Array, questionStats: Array }}
 */
function buildSessionResults(session, quiz) {
  // ── Leaderboard ────────────────────────────────────────────────
  const leaderboard = [...session.players]
    .sort((a, b) => b.score - a.score)
    .map((p, i) => ({
      rank:      i + 1,
      name:      p.name,
      builderId: p.builderId || null,
      score:     p.score,
    }))

  // ── Per-question stats ─────────────────────────────────────────
  const snapshotMap = new Map(
    session.voteSnapshots.map(v => [v.questionIndex, v])
  )

  const questionStats = quiz.questions.map((q, i) => {
    const snapshot = snapshotMap.get(i)
    const votes    = snapshot ? snapshot.votes : new Array(q.options.length).fill(0)
    const total    = votes.reduce((a, b) => a + b, 0)

    return {
      index:        i,
      text:         q.text,
      options:      q.options,
      correctIndex: q.correctIndex,
      votes,
      total,
      percentages:  votes.map(v => (total > 0 ? Math.round((v / total) * 100) : 0)),
      correctRate:  total > 0
        ? Math.round((votes[q.correctIndex] / total) * 100)
        : 0,
    }
  })

  return { leaderboard, questionStats }
}

module.exports = { buildSessionResults }
