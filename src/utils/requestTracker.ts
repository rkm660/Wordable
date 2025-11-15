// Request tracker utility to monitor API calls
interface RequestLog {
  id: string
  url: string
  method: string
  status: number
  success: boolean
  timestamp: Date
  responseTime: number
}

const STORAGE_KEY = 'lively_request_logs'
const MAX_LOGS = 10000 // Keep last 10k requests

// Store request logs in localStorage
export function logRequest(
  url: string,
  method: string,
  status: number,
  responseTime: number
) {
  try {
    const logs = getRequestLogs()
    const newLog: RequestLog = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      url,
      method,
      status,
      success: status >= 200 && status < 400,
      timestamp: new Date(),
      responseTime,
    }

    logs.push(newLog)

    // Keep only the most recent logs
    if (logs.length > MAX_LOGS) {
      logs.splice(0, logs.length - MAX_LOGS)
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(logs))
  } catch (error) {
    console.error('Failed to log request:', error)
  }
}

export function getRequestLogs(): RequestLog[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return []
    const logs = JSON.parse(stored)
    // Convert timestamp strings back to Date objects
    return logs.map((log: any) => ({
      ...log,
      timestamp: new Date(log.timestamp),
    }))
  } catch (error) {
    console.error('Failed to get request logs:', error)
    return []
  }
}

export function getRequestStats(days: number = 7) {
  const logs = getRequestLogs()
  const cutoffDate = new Date()
  cutoffDate.setDate(cutoffDate.getDate() - days)

  const recentLogs = logs.filter((log) => log.timestamp >= cutoffDate)

  const total = recentLogs.length
  const successful = recentLogs.filter((log) => log.success).length
  const failed = recentLogs.filter((log) => !log.success).length
  const successRate = total > 0 ? (successful / total) * 100 : 100

  // Group by hour for time series
  const hourlyData: Record<string, { success: number; failed: number }> = {}
  
  recentLogs.forEach((log) => {
    const hour = new Date(log.timestamp)
    hour.setMinutes(0, 0, 0)
    const hourKey = hour.toISOString()
    
    if (!hourlyData[hourKey]) {
      hourlyData[hourKey] = { success: 0, failed: 0 }
    }
    
    if (log.success) {
      hourlyData[hourKey].success++
    } else {
      hourlyData[hourKey].failed++
    }
  })

  // Convert to array and sort
  const timeSeries = Object.entries(hourlyData)
    .map(([timestamp, counts]) => ({
      timestamp: new Date(timestamp),
      success: counts.success,
      failed: counts.failed,
      total: counts.success + counts.failed,
    }))
    .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime())

  // Group by endpoint
  const endpointStats: Record<string, { success: number; failed: number; total: number }> = {}
  
  recentLogs.forEach((log) => {
    const endpoint = log.url.split('?')[0] // Remove query params
    if (!endpointStats[endpoint]) {
      endpointStats[endpoint] = { success: 0, failed: 0, total: 0 }
    }
    endpointStats[endpoint].total++
    if (log.success) {
      endpointStats[endpoint].success++
    } else {
      endpointStats[endpoint].failed++
    }
  })

  return {
    total,
    successful,
    failed,
    successRate,
    timeSeries,
    endpointStats: Object.entries(endpointStats).map(([endpoint, stats]) => ({
      endpoint,
      ...stats,
      successRate: stats.total > 0 ? (stats.success / stats.total) * 100 : 0,
    })),
  }
}

export function clearRequestLogs() {
  localStorage.removeItem(STORAGE_KEY)
}

