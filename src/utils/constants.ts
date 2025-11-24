// Shared constants and utilities

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://lively-api-staging.fly.dev'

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

