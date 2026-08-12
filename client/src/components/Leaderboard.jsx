const AVATAR_COLORS = [
  { bg: 'rgba(245,158,11,.15)', color: '#fbbf24' },
  { bg: 'rgba(148,163,184,.12)', color: '#94a3b8' },
  { bg: 'rgba(180,83,9,.12)', color: '#d97706' },
  { bg: 'var(--aws-orange-light)', color: 'var(--aws-orange)' },
  { bg: 'rgba(34,197,94,.12)', color: 'var(--green-l)' },
  { bg: 'rgba(239,68,68,.1)', color: '#f87171' },
  { bg: 'rgba(168,85,247,.12)', color: '#c084fc' },
  { bg: 'rgba(14,165,233,.12)', color: '#38bdf8' },
]

export default function Leaderboard({ data = [], highlightId = null }) {
  return (
    <div>
      {data.length > 0 && (
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: 12, 
          padding: '12px 14px', 
          borderRadius: 'var(--r)', 
          background: '#111827', // Deep Navy to match sidebar
          color: '#F8FAFC',
          marginBottom: 12,
          fontSize: 11,
          fontWeight: 800,
          textTransform: 'uppercase',
          letterSpacing: '1px'
        }}>
          <div style={{ width: 74, flexShrink: 0, textAlign: 'center' }}>Rank</div>
          <div style={{ flex: 1 }}>Name</div>
          <div style={{ flex: 1, paddingLeft: 12 }}>Builder ID</div>
          <div style={{ flexShrink: 0, minWidth: 60, textAlign: 'right' }}>Score</div>
        </div>
      )}
      {data.map((player, idx) => {
        const rank = player.rank || idx + 1
        const rankClass = rank === 1 ? 'gold' : rank === 2 ? 'silver' : rank === 3 ? 'bronze' : ''
        const isMe = highlightId && (player.playerId === highlightId || player.id === highlightId)
        const colors = AVATAR_COLORS[idx % AVATAR_COLORS.length]
        const initials = player.name ? player.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) : '??'

        return (
          <div
            key={player.playerId || player.id || player.name || idx}
            className={`lb-row ${isMe ? 'me' : ''}`}
            style={{ opacity: player.active !== false ? 1 : 0.5 }}
          >
            <div className={`lb-rank ${rankClass}`}>{rank}</div>
            <div
              className="lb-av"
              style={{ background: colors.bg, color: colors.color }}
            >
              {initials}
            </div>
            <div className="lb-name" style={{ display: 'flex', alignItems: 'center', gap: 6, flex: 1 }}>
              {player.name}
              {isMe && <span style={{ fontSize: 10, color: 'var(--aws-orange)', fontWeight: 800 }}>(YOU)</span>}
            </div>
            
            <div style={{ flex: 1, color: 'var(--text3)', fontSize: 13, fontWeight: 500, paddingLeft: 12 }}>
              {player.builderId ? `@${player.builderId}` : '-'}
            </div>

            <div className="lb-score" style={{ flexShrink: 0, minWidth: 60, textAlign: 'right' }}>
              {player.score?.toLocaleString() || 0}
            </div>
            {player.rankChange !== undefined && player.rankChange !== 0 && (
              <div style={{ fontSize: 12, fontWeight: 700, flexShrink: 0 }}>
                {player.rankChange > 0 && <span style={{ color: 'var(--green-l)' }}>▲{player.rankChange}</span>}
                {player.rankChange < 0 && <span style={{ color: '#f87171' }}>▼{Math.abs(player.rankChange)}</span>}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
