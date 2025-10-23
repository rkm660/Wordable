import { useAuth0 } from '@auth0/auth0-react'
import { toast } from 'react-hot-toast'
import { CheckIcon, XMarkIcon } from '@heroicons/react/24/outline'
import React from 'react'

type Preferences = {
  should_notify_payment_received: boolean
  should_notify_payment_failed: boolean
  should_notify_membership_renewed: boolean
  should_notify_membership_canceled: boolean
  should_notify_payout_processed: boolean
  should_notify_weekly_reports: boolean
  should_notify_chat_assistant: boolean
  should_notify_gopay_news: boolean
}

const toastStyle = {
  background: '#ffffff',
  color: '#111827',
  padding: '12px 16px',
  borderRadius: '6px',
  fontSize: '12px',
  boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
}

export const usePreferences = () => {
  const { user, getAccessTokenSilently } = useAuth0()

  const fetchPreferences = async (): Promise<Preferences> => {
    try {
      if (!user?.sub) {
        throw new Error('User ID not available')
      }

      const token = await getAccessTokenSilently({
        authorizationParams: {
          audience: 'http://localhost:8080',
          scope: 'openid profile email'
        }
      })

      const response = await fetch(`http://localhost:8080/api/users/${user.sub}/preferences`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch preferences')
      }

      // The API now returns preferences directly in the data object
      return data.data || {
        should_notify_payment_received: false,
        should_notify_payment_failed: false,
        should_notify_membership_renewed: false,
        should_notify_membership_canceled: false,
        should_notify_payout_processed: false,
        should_notify_weekly_reports: false,
        should_notify_chat_assistant: false,
        should_notify_gopay_news: false
      };
    } catch (error) {
      toast.error('Failed to load preferences. Please refresh the page.', {
        duration: 3000,
        position: 'top-right',
        style: toastStyle,
        icon: React.createElement(XMarkIcon, { className: 'h-5 w-5 text-red-600' })
      })
      throw error
    }
  }

  const updatePreferences = async (preferences: Preferences): Promise<void> => {
    try {
      const token = await getAccessTokenSilently({
        authorizationParams: {
          audience: 'http://localhost:8080',
          scope: 'openid profile email'
        }
      })

      // Send the preferences object directly as the request body
      const response = await fetch('http://localhost:8080/api/users/preferences', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(preferences),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update preferences')
      }

      toast.success('Preferences saved!', {
        duration: 3000,
        position: 'top-right',
        style: toastStyle,
        icon: React.createElement(CheckIcon, { className: 'h-5 w-5 text-green-600' })
      })
    } catch (error) {
      toast.error('Failed to save preferences. Please try again.', {
        duration: 3000,
        position: 'top-right',
        style: toastStyle,
        icon: React.createElement(XMarkIcon, { className: 'h-5 w-5 text-red-600' })
      })
      throw error
    }
  }

  return { updatePreferences, fetchPreferences }
}

// For backward compatibility
export const useNotificationPreferences = usePreferences; 