// Intercept fetch calls to track requests
import { logRequest } from './requestTracker'

// Store original fetch
const originalFetch = window.fetch

// Override fetch
window.fetch = async function (...args): Promise<Response> {
  const [input, init] = args
  const url = typeof input === 'string' ? input : input.url
  const method = init?.method || 'GET'
  
  const startTime = Date.now()
  
  try {
    const response = await originalFetch(...args)
    const responseTime = Date.now() - startTime
    
    // Log the request
    logRequest(url, method, response.status, responseTime)
    
    return response
  } catch (error) {
    const responseTime = Date.now() - startTime
    
    // Log failed request (network error)
    logRequest(url, method, 0, responseTime)
    
    throw error
  }
}

// Export to enable/disable if needed
export function enableRequestTracking() {
  // Already enabled by default
}

export function disableRequestTracking() {
  window.fetch = originalFetch
}

