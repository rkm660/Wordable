import React, { useState } from 'react'

type Varietal = { name: string; percent: number }

// Consistent color mapping for grape varieties
const VARIETY_COLORS: { [key: string]: string } = {
  'Tempranillo': '#10B981', // green
  'Garnacha': '#F59E42', // orange
  'Graciano': '#6366F1', // indigo
  'Mazuelo': '#F43F5E', // pink
  'Cabernet Sauvignon': '#FBBF24', // yellow
  'Cabernet Franc': '#3B82F6', // blue
  'Merlot': '#A78BFA', // purple
  'Malbec': '#F87171', // red
  'Pedro Ximénez': '#8B5CF6', // violet
  'Moscatel': '#06B6D4', // cyan
  'Syrah': '#84CC16', // lime
  'Pinot Noir': '#EC4899', // pink
  'Chardonnay': '#FCD34D', // amber
  'Sauvignon Blanc': '#34D399', // emerald
  'Riesling': '#60A5FA', // sky blue
  'Viognier': '#F472B6', // rose
  'Albariño': '#A3E635', // lime green
  'Godello': '#F59E0B', // amber
  'Mencía': '#EF4444', // red
  'Monastrell': '#7C3AED', // violet
}

// Fallback colors for any varieties not in the mapping
const FALLBACK_COLORS = [
  '#10B981', '#F59E42', '#6366F1', '#F43F5E', '#FBBF24',
  '#3B82F6', '#A78BFA', '#F87171', '#8B5CF6', '#06B6D4'
]

function getPieSegments(variety: Varietal[]) {
  let startAngle = 0
  return variety.map((v, i) => {
    const angle = (v.percent / 100) * 360
    const endAngle = startAngle + angle
    const largeArc = angle > 180 ? 1 : 0
    // Pie chart radius and center
    const r = 22, cx = 24, cy = 24
    // Convert angles to radians
    const start = {
      x: cx + r * Math.cos((Math.PI * (startAngle - 90)) / 180),
      y: cy + r * Math.sin((Math.PI * (startAngle - 90)) / 180),
    }
    const end = {
      x: cx + r * Math.cos((Math.PI * (endAngle - 90)) / 180),
      y: cy + r * Math.sin((Math.PI * (endAngle - 90)) / 180),
    }
    const path = [
      `M ${cx} ${cy}`,
      `L ${start.x} ${start.y}`,
      `A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y}`,
      'Z',
    ].join(' ')
    // For tooltip positioning, get the middle angle
    const midAngle = startAngle + angle / 2
    const tooltipX = cx + (r + 4) * Math.cos((Math.PI * (midAngle - 90)) / 180)
    const tooltipY = cy + (r + 4) * Math.sin((Math.PI * (midAngle - 90)) / 180)
    startAngle = endAngle
    
    // Get consistent color for this variety
    const color = VARIETY_COLORS[v.name] || FALLBACK_COLORS[i % FALLBACK_COLORS.length]
    
    return { path, color, name: v.name, percent: v.percent, tooltipX, tooltipY }
  })
}

export default function VarietyPieChart({ variety }: { variety: Varietal[] }) {
  const [hovered, setHovered] = useState<number | null>(null)
  const segments = getPieSegments(variety)
  return (
    <div className="relative" style={{ width: 48, height: 48 }}>
      <svg width={48} height={48} viewBox="0 0 48 48">
        {segments.map((seg, i) => (
          <path
            key={i}
            d={seg.path}
            fill={seg.color}
            onMouseEnter={() => setHovered(i)}
            onMouseLeave={() => setHovered(null)}
            style={{ cursor: 'pointer' }}
          />
        ))}
        <circle cx={24} cy={24} r={22} fill="none" stroke="#fff" strokeWidth={1} />
      </svg>
      {hovered !== null && (
        <div
          className="absolute z-10 px-2 py-1 rounded bg-gray-900 text-xs text-white whitespace-nowrap shadow-lg"
          style={{
            left: `calc(${segments[hovered].tooltipX}px - 50%)`,
            top: `${segments[hovered].tooltipY - 28}px`,
            minWidth: 0,
            maxWidth: 120,
            fontSize: 11,
            pointerEvents: 'none',
            textAlign: 'center',
            transform: 'translateX(-50%)',
          }}
        >
          {segments[hovered].percent}% {segments[hovered].name}
        </div>
      )}
    </div>
  )
} 