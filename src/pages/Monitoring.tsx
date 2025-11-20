import { useState } from 'react'
import { CheckCircleIcon, ExclamationTriangleIcon, XCircleIcon } from '@heroicons/react/24/outline'

type Status = 'operational' | 'degraded' | 'down'

interface Service {
  id: string
  name: string
  description: string
  category: string
  status: Status
  uptime: number // percentage
  timeSeries: Array<{ timestamp: Date; status: Status }>
}

// Generate time series data for the last 30 days
function generateTimeSeries(status: Status, days: number = 30): Array<{ timestamp: Date; status: Status }> {
  const data: Array<{ timestamp: Date; status: Status }> = []
  const now = new Date()
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now)
    date.setDate(date.getDate() - i)
    
    // Vary the number of requests per day to simulate different traffic volumes
    // Base: 24 requests per day (hourly), but vary between 8-48 requests
    // Use a sine wave pattern to create realistic variation (weekends lower, weekdays higher)
    const dayOfWeek = date.getDay() // 0 = Sunday, 6 = Saturday
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6
    const baseRequests = isWeekend ? 12 : 30 // Lower on weekends
    const variation = Math.sin((i / days) * Math.PI * 4) * 8 // Add some wave pattern
    const requestsPerDay = Math.max(8, Math.round(baseRequests + variation))
    
    // Generate data points for this day
    for (let j = 0; j < requestsPerDay; j++) {
      // Distribute requests throughout the day
      const hour = Math.floor((j / requestsPerDay) * 24)
      const minute = Math.floor(((j / requestsPerDay) * 24 - hour) * 60)
      const timestamp = new Date(date)
      timestamp.setHours(hour, minute, 0, 0)
      
      let hourStatus: Status = status
      const rand = Math.random()
      
      if (status === 'operational') {
        // Operational: mostly operational with occasional issues
        if (rand < 0.002) hourStatus = 'down'
        else if (rand < 0.02) hourStatus = 'degraded'
        else hourStatus = 'operational'
      } else if (status === 'degraded') {
        // Degraded: mix of operational, degraded, and some down
        // Target ~98.5% uptime (operational)
        if (rand < 0.015) hourStatus = 'down' // 1.5% down
        else if (rand < 0.25) hourStatus = 'degraded' // ~23.5% degraded
        else hourStatus = 'operational' // ~75% operational
      } else if (status === 'down') {
        // Down: mostly down with some degraded
        if (rand < 0.9) hourStatus = 'down'
        else if (rand < 0.95) hourStatus = 'degraded'
        else hourStatus = 'operational'
      }
      
      data.push({ timestamp, status: hourStatus })
    }
  }
  
  return data
}

// Mock services data - user-focused
const mockServices: Service[] = [
  {
    id: 'app',
    name: 'App & Website',
    description: 'Core application functionality',
    category: 'Core Services',
    status: 'operational',
    uptime: 99.9,
    timeSeries: generateTimeSeries('operational'),
  },
  {
    id: 'payments',
    name: 'Payments',
    description: 'Processing payments and subscriptions',
    category: 'Core Services',
    status: 'operational',
    uptime: 99.9,
    timeSeries: generateTimeSeries('operational'),
  },
  {
    id: 'authentication',
    name: 'Login & Security',
    description: 'User authentication and account access',
    category: 'Core Services',
    status: 'operational',
    uptime: 99.95,
    timeSeries: generateTimeSeries('operational'),
  },
  {
    id: 'notifications',
    name: 'Notifications',
    description: 'Email and SMS notifications',
    category: 'Features',
    status: 'operational',
    uptime: 99.6,
    timeSeries: generateTimeSeries('operational'),
  },
  {
    id: 'realtime',
    name: 'Real-time Updates',
    description: 'Live chat and real-time features',
    category: 'Features',
    status: 'degraded',
    uptime: 98.5,
    timeSeries: generateTimeSeries('degraded'),
  },
  {
    id: 'file-upload',
    name: 'File Uploads',
    description: 'Uploading and managing files',
    category: 'Features',
    status: 'operational',
    uptime: 99.8,
    timeSeries: generateTimeSeries('operational'),
  },
]

function getStatusIcon(status: Status) {
  switch (status) {
    case 'operational':
      return <CheckCircleIcon className="h-5 w-5 text-green-500" />
    case 'degraded':
      return <ExclamationTriangleIcon className="h-5 w-5 text-yellow-500" />
    case 'down':
      return <XCircleIcon className="h-5 w-5 text-red-500" />
  }
}

function getStatusBadge(status: Status) {
  const baseClasses = 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium'
  switch (status) {
    case 'operational':
      return `${baseClasses} bg-green-100 text-green-800`
    case 'degraded':
      return `${baseClasses} bg-yellow-100 text-yellow-800`
    case 'down':
      return `${baseClasses} bg-red-100 text-red-800`
  }
}

function getStatusLabel(status: Status) {
  switch (status) {
    case 'operational':
      return 'All Systems Normal'
    case 'degraded':
      return 'Some Issues'
    case 'down':
      return 'Service Unavailable'
  }
}

// Simple time series chart component
function TimeSeriesChart({ data }: { data: Array<{ timestamp: Date; status: Status }> }) {
  // Group by day and calculate success/failure counts
  const dailyData = []
  const days = 30
  const now = new Date()
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now)
    date.setDate(date.getDate() - i)
    date.setHours(0, 0, 0, 0)
    
    const dayEnd = new Date(date)
    dayEnd.setHours(23, 59, 59, 999)
    
    const dayPoints = data.filter(
      (point) => point.timestamp >= date && point.timestamp <= dayEnd
    )
    
    const success = dayPoints.filter((p) => p.status === 'operational').length
    const failed = dayPoints.filter((p) => p.status !== 'operational').length
    const total = dayPoints.length || 1 // Avoid division by zero
    
    dailyData.push({ date, success, failed, total })
  }
  
  // Find max total for scaling
  const maxTotal = Math.max(...dailyData.map((d) => d.total), 1)
  
  return (
    <div className="w-full relative">
      <div className="h-16 w-full flex items-end space-x-0.5 relative">
        {dailyData.map((day, index) => {
          const successRatio = day.success / day.total
          const failedRatio = day.failed / day.total
          const barHeight = (day.total / maxTotal) * 100
          
          const formattedDate = day.date.toLocaleDateString('en-US', { 
            weekday: 'short', 
            month: 'short', 
            day: 'numeric',
            year: 'numeric'
          })
          
          return (
            <div
              key={index}
              className="flex-1 flex flex-col rounded-t transition-all hover:opacity-90 relative group hover:z-50"
              style={{ height: `${Math.max(barHeight, 5)}%` }}
            >
              {/* Stacked bar: green for success, red for failure */}
              <div className="flex-1 flex flex-col-reverse w-full rounded-t">
                {/* Success portion (green) */}
                {successRatio > 0 && (
                  <div
                    className="bg-green-500 w-full transition-all"
                    style={{ height: `${successRatio * 100}%` }}
                  />
                )}
                {/* Failed portion (red) */}
                {failedRatio > 0 && (
                  <div
                    className="bg-red-500 w-full transition-all"
                    style={{ height: `${failedRatio * 100}%` }}
                  />
                )}
              </div>
              
              {/* Tooltip */}
              <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-[9999]">
                <div>{formattedDate}</div>
                <div className="mt-1 pt-1 border-t border-gray-700">
                  <div className="text-green-400">Success: {day.success}</div>
                  <div className="text-red-400">Failed: {day.failed}</div>
                  <div className="text-gray-400 mt-1">Total: {day.total}</div>
                </div>
                <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1">
                  <div className="border-4 border-transparent border-t-gray-900"></div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default function Monitoring() {
  const [services] = useState<Service[]>(mockServices)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Monitoring</h1>
        <p className="mt-1 text-sm text-gray-500">
          Track the status and performance of all services
        </p>
      </div>

      {/* Overall Status Summary */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">All Systems Operational</h2>
            <p className="text-sm text-gray-500 mt-1 italic">
              All core features are available and running smoothly
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <CheckCircleIcon className="h-8 w-8 text-green-500" />
            <span className="text-lg font-semibold text-green-600">99.8%</span>
            <span className="text-sm text-gray-500">uptime</span>
          </div>
        </div>
      </div>

      {/* All Services */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        <div className="divide-y divide-gray-200">
          {services.map((service) => (
            <div key={service.id} className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3 flex-1">
                  {getStatusIcon(service.status)}
                  <div className="flex-1">
                    <h3 className="text-base font-semibold text-gray-900">{service.name}</h3>
                    <p className="text-sm text-gray-500 mt-0.5">{service.description}</p>
                    <div className="mt-2">
                      <span className={getStatusBadge(service.status)}>
                        {getStatusLabel(service.status)}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-right ml-4">
                  <div className="text-lg font-semibold text-gray-900">
                    {service.uptime.toFixed(1)}%
                  </div>
                  <div className="text-xs text-gray-500">reliability</div>
                </div>
              </div>
              <div className="mt-4">
                <div className="mb-2">
                  <span className="text-xs font-medium text-gray-700">Performance over the last 30 days</span>
                </div>
                <TimeSeriesChart data={service.timeSeries} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
