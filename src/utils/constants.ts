// Shared constants and utilities

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL

if (!apiBaseUrl) {
  throw new Error(
    'VITE_API_BASE_URL environment variable is required. Please set it in your .env file or deployment environment.'
  )
}

// Validate URL format
try {
  new URL(apiBaseUrl)
} catch {
  throw new Error('Invalid VITE_API_BASE_URL format. Must be a valid URL.')
}

export const API_BASE_URL = apiBaseUrl

// Common toast styles
export const toastStyles = {
  background: '#ffffff',
  color: '#111827',
  padding: '12px 16px',
  borderRadius: '6px',
  fontSize: '12px',
  boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
} as const

// Network error detection
export function isNetworkError(errorMessage: string): boolean {
  return (
    errorMessage.includes('Token verification failed') ||
    errorMessage.includes('HTTPSConnectionPool') ||
    errorMessage.includes('Max retries exceeded') ||
    errorMessage.includes('NameResolutionError') ||
    errorMessage.includes('Failed to resolve') ||
    errorMessage.includes('Failed to fetch') ||
    errorMessage.includes('NetworkError') ||
    errorMessage.includes('Network request failed') ||
    errorMessage === 'Network error'
  )
}

// Common classNames utility
export function classNames(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ')
}

