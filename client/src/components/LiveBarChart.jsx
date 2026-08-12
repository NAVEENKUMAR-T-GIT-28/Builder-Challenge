import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell, ResponsiveContainer } from 'recharts'

export default function LiveBarChart({ votes = [], options = [], correctIndex = null }) {
  const data = options.map((label, i) => ({
    name: label,
    votes: votes[i] || 0,
  }))

  function getBarColor(index) {
    if (correctIndex === null) return 'var(--aws-orange)'   // orange while voting
    return index === correctIndex ? '#22c55e' : '#ef4444'  // green correct, red wrong
  }

  return (
    <ResponsiveContainer width="100%" height={340}>
      <BarChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 80 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis
          dataKey="name"
          tick={{ fill: 'var(--text2)', fontSize: 11, fontWeight: 600 }}
          axisLine={{ stroke: 'var(--border)' }}
          tickLine={false}
          angle={-35}
          textAnchor="end"
          interval={0}
          tickFormatter={(val) => val.length > 28 ? val.substring(0, 28) + '...' : val}
        />
        <YAxis
          allowDecimals={false}
          tick={{ fill: 'var(--text3)', fontSize: 12 }}
          axisLine={{ stroke: 'var(--border)' }}
          tickLine={false}
        />
        <Tooltip
          contentStyle={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 8,
            color: 'var(--text)',
            fontSize: 13,
            fontWeight: 600,
            boxShadow: 'var(--shadow-md)'
          }}
          cursor={{ fill: 'rgba(0,0,0,0.04)' }}
        />
        <Bar dataKey="votes" isAnimationActive={true} animationDuration={500} radius={[6, 6, 0, 0]}>
          {data.map((_, index) => (
            <Cell key={index} fill={getBarColor(index)} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
