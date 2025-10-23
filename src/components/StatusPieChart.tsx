import { useState } from 'react'

type StatusData = { 
  name: string
  count: number
}

// Color mapping for status types
const STATUS_COLORS: { [key: string]: string } = {
  'Authorized': '#10B981', // green
  'Unauthorized': '#EF4444', // red
  'Discontinued': '#6B7280', // gray
  'In Stock': '#10B981', // green
  'Out of Stock': '#EF4444', // red
  'Low Stock': '#F59E0B', // amber
}

// Fallback colors
const FALLBACK_COLORS = [
  '#10B981', '#EF4444', '#6B7280', '#F59E0B', '#3B82F6'
]

function getPieSegments(data: StatusData[]) {
  const total = data.reduce((sum, item) => sum + item.count, 0)
  if (total === 0) return []
  
  let startAngle = 0
  return data.map((item, i) => {
    const percentage = item.count / total
    const angle = (percentage * 360)
    const endAngle = startAngle + angle
    const largeArc = angle > 180 ? 1 : 0
    
    // Pie chart radius and center - match VarietyPieChart exactly
    const r = 22, cx = 24, cy = 24
    
    // Handle full circle case (360 degrees)
    if (angle >= 360) {
      const path = `M ${cx} ${cy} m -${r} 0 a ${r} ${r} 0 1 1 ${r * 2} 0 a ${r} ${r} 0 1 1 -${r * 2} 0`
      const tooltipX = cx
      const tooltipY = cy - r - 4
      
      startAngle = endAngle
      
      // Get consistent color for this status
      const color = STATUS_COLORS[item.name] || FALLBACK_COLORS[i % FALLBACK_COLORS.length]
      
      return { 
        path, 
        color, 
        name: item.name, 
        count: item.count, 
        percentage: Math.round(percentage * 100),
        tooltipX, 
        tooltipY 
      }
    }
    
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
    
    // Get consistent color for this status
    const color = STATUS_COLORS[item.name] || FALLBACK_COLORS[i % FALLBACK_COLORS.length]
    
    return { 
      path, 
      color, 
      name: item.name, 
      count: item.count, 
      percentage: Math.round(percentage * 100),
      tooltipX, 
      tooltipY 
    }
  })
}

export default function StatusPieChart({ data }: { data: StatusData[] }) {
  const [hovered, setHovered] = useState<number | null>(null)
  const segments = getPieSegments(data)
  
  if (segments.length === 0) {
    return (
      <div className="flex items-center justify-center w-12 h-12 bg-gray-100 rounded-full">
        <span className="text-xs text-gray-500">No data</span>
      </div>
    )
  }
  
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
          {segments[hovered].count} {segments[hovered].name} ({segments[hovered].percentage}%)
        </div>
      )}
    </div>
  )
}
