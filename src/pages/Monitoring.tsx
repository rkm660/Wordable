import { useState, useEffect, useCallback } from 'react'
import { useAuth0 } from '@auth0/auth0-react'
import { CheckCircleIcon, ExclamationTriangleIcon, XCircleIcon } from '@heroicons/react/24/outline'
import { useProject } from '../contexts/ProjectContext'
import { API_BASE_URL } from '../utils/constants'

interface Service {
  id: string
  name: string
  description: string
  status: string
  uptime: number
  summaries: Array<{ date: string; success_count: number; error_count: number }>
}

interface ServiceData {
  title: string
  status: string
  description: string
  event_summaries: Array<{ date: string; success_count: number; error_count: number }>
}

type MonitoringResponse = Record<string, ServiceData>

function getStatusIcon(status: string) {
  if (status === 'Service Unavailable') {
    return <XCircleIcon className="h-5 w-5 text-red-500" />
  } else if (status === 'Some Issues') {
      return <ExclamationTriangleIcon className="h-5 w-5 text-yellow-500" />
  }
  return <CheckCircleIcon className="h-5 w-5 text-green-500" />
}

function getStatusBadge(status: string) {
  const baseClasses = 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium'
  if (status === 'Service Unavailable') {
    return `${baseClasses} bg-red-100 text-red-800`
  } else if (status === 'Some Issues') {
      return `${baseClasses} bg-yellow-100 text-yellow-800`
  }
  return `${baseClasses} bg-green-100 text-green-800`
}

// Simple time series chart component
function TimeSeriesChart({ 
  summaries 
}: { 
  summaries: Array<{ date: string; success_count: number; error_count: number }> 
}) {
  // Create a map of summaries by date
  const summariesByDate = new Map<string, { success_count: number; error_count: number }>()
  summaries.forEach((summary) => {
    summariesByDate.set(summary.date, {
      success_count: summary.success_count,
      error_count: summary.error_count,
    })
  })
  
  // Group by day for the last 30 days
  const dailyData = []
  const days = 30
  const now = new Date()
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now)
    date.setDate(date.getDate() - i)
    date.setHours(0, 0, 0, 0)
    
    const dateString = date.toISOString().split('T')[0]
    const summary = summariesByDate.get(dateString)
    
    if (summary) {
      dailyData.push({
        date,
        success: summary.success_count,
        failed: summary.error_count,
        total: summary.success_count + summary.error_count,
      })
    } else {
      // Day without data - show empty bar
      dailyData.push({
        date,
        success: 0,
        failed: 0,
        total: 0,
      })
    }
  }
  
  // Find max total for scaling (exclude days with 0 total)
  const maxTotal = Math.max(...dailyData.filter((d) => d.total > 0).map((d) => d.total), 1)
  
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
          
          const hasData = day.total > 0
          
          return (
            <div
              key={index}
              className="flex-1 flex flex-col rounded-t transition-all hover:opacity-90 relative group hover:z-50"
              style={{ height: `${Math.max(barHeight, hasData ? 5 : 2)}%` }}
            >
              {/* Stacked bar: green for success, red for failure */}
              {hasData ? (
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
              ) : (
                <div className="flex-1 w-full rounded-t bg-gray-100 opacity-50" />
              )}
              
              {/* Tooltip */}
              <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-[9999]">
                <div>{formattedDate}</div>
                {hasData ? (
                <div className="mt-1 pt-1 border-t border-gray-700">
                  <div className="text-green-400">Success: {day.success}</div>
                  <div className="text-red-400">Failed: {day.failed}</div>
                  <div className="text-gray-400 mt-1">Total: {day.total}</div>
                </div>
                ) : (
                  <div className="mt-1 pt-1 border-t border-gray-700">
                    <div className="text-gray-400">No data</div>
                  </div>
                )}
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
  const { getAccessTokenSilently } = useAuth0()
  const { selectedProject } = useProject()
  const [services, setServices] = useState<Service[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [overallUptime, setOverallUptime] = useState(0)
  const [overallStatus, setOverallStatus] = useState<string>('All Systems Normal')

  const fetchMonitoringData = useCallback(async () => {
    if (!selectedProject?.id) {
      setServices([])
      setIsLoading(false)
      return
    }

    setIsLoading(true)

    try {
      const accessToken = await getAccessTokenSilently({
        authorizationParams: {
          audience: import.meta.env.VITE_AUTH0_AUDIENCE,
          scope: 'openid profile email',
        },
      })

      // Fetch event summaries
      const summariesResponse = await fetch(
        `${API_BASE_URL}/api/projects/${selectedProject.id}/event-summaries`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
        }
      )

      const summariesData: MonitoringResponse = await summariesResponse.json()

      if (!summariesResponse.ok) {
        throw new Error('Failed to fetch event summaries')
      }

      // Transform data into services
      const transformedServices: Service[] = []
      let totalSuccess = 0
      let totalErrors = 0

      Object.entries(summariesData || {}).forEach(([serviceKey, serviceData]) => {
        const { title, status, description, event_summaries: summaries } = serviceData

        // Calculate uptime from summaries
        let serviceSuccess = 0
        let serviceErrors = 0

        summaries.forEach((summary) => {
          serviceSuccess += summary.success_count
          serviceErrors += summary.error_count
        })

        totalSuccess += serviceSuccess
        totalErrors += serviceErrors

        const total = serviceSuccess + serviceErrors
        const uptime = total > 0 ? (serviceSuccess / total) * 100 : 100

        transformedServices.push({
          id: serviceKey.toLowerCase().replace(/\s+/g, '-'),
          name: title,
          description: description || 'Service monitoring data',
          status,
          uptime,
          summaries,
        })
      })

      // Calculate overall uptime
      const overallTotal = totalSuccess + totalErrors
      const overallUptimeValue = overallTotal > 0 ? (totalSuccess / overallTotal) * 100 : 100

      // Determine overall status based on uptime percentage
      // >= 99.5% = All Systems Normal (green)
      // >= 97.5% and < 99.5% = Some Issues (yellow)
      // < 97.5% = Service Unavailable (red)
      let overallStatusValue: string
      if (overallUptimeValue >= 99.5) {
        overallStatusValue = 'All Systems Normal'
      } else if (overallUptimeValue >= 97.5) {
        overallStatusValue = 'Some Issues'
      } else {
        overallStatusValue = 'Service Unavailable'
      }

      setOverallUptime(overallUptimeValue)
      setOverallStatus(overallStatusValue)
      setServices(transformedServices)
    } catch (error) {
      console.error('Error fetching monitoring data:', error)
      setServices([])
    } finally {
      setIsLoading(false)
    }
  }, [selectedProject, getAccessTokenSilently])

  useEffect(() => {
    fetchMonitoringData()
  }, [fetchMonitoringData])

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Monitoring</h1>
          <p className="mt-1 text-sm text-gray-500 hidden md:block">Track the status and performance of all services</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
          <p className="text-sm text-gray-500">Loading monitoring data...</p>
        </div>
      </div>
    )
  }

  if (services.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Monitoring</h1>
          <p className="mt-1 text-sm text-gray-500 hidden md:block">Track the status and performance of all services</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
          <p className="text-sm text-gray-500">No monitoring data available for this project.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Monitoring</h1>
        <p className="mt-1 text-sm text-gray-500 hidden md:block">
          Track the status and performance of all services
        </p>
      </div>

      {/* Overall Status Summary */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              {selectedProject?.monitoring_summary?.title || (
                overallStatus === 'All Systems Normal'
                  ? 'All Systems Operational'
                  : overallStatus === 'Some Issues'
                  ? 'Some Issues Detected'
                  : 'Service Unavailable'
              )}
            </h2>
            <p className="text-sm text-gray-500 mt-1 italic">
              {selectedProject?.monitoring_summary?.description || (
                overallStatus === 'All Systems Normal'
                  ? 'All core features are available and running smoothly'
                  : overallStatus === 'Some Issues'
                  ? 'Some services are experiencing issues'
                  : 'Multiple services are experiencing outages'
              )}
            </p>
          </div>
          <div className="flex items-center space-x-2">
            {getStatusIcon(overallStatus)}
            <span
              className={`text-lg font-semibold ${
                overallStatus === 'All Systems Normal'
                  ? 'text-green-600'
                  : overallStatus === 'Some Issues'
                  ? 'text-yellow-600'
                  : 'text-red-600'
              }`}
            >
              {overallUptime.toFixed(1)}%
            </span>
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
                        {service.status}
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
                <TimeSeriesChart summaries={service.summaries} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
