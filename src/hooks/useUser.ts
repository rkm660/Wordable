import { useAuth0 } from '@auth0/auth0-react'
import { toast } from 'react-hot-toast'
import { useRef } from 'react'

type NotificationPreferences = {
  should_notify_payment_received: boolean
  should_notify_payment_failed: boolean
  should_notify_membership_renewed: boolean
  should_notify_membership_canceled: boolean
  should_notify_payout_processed: boolean
  should_notify_weekly_reports: boolean
  should_notify_chat_assistant: boolean
  should_notify_gopay_news: boolean
}

type UserCreatePayload = {
  auth_zero_user_id: string
  auth_zero_email: string
  name?: string | null
  stripe_customer_id: string
  stripe_business_name: string
  stripe_business_website: string
  stripe_business_bank_account_last4: string
  notification_preferences_mapping: NotificationPreferences
}

export const useUser = () => {
  const { user, getAccessTokenSilently } = useAuth0()
  const hasCreatedUser = useRef(false)

  const createUser = async () => {
    if (!user || hasCreatedUser.current) return

    hasCreatedUser.current = true

    // Check if user is from Auth0's database
    const isAuth0DBUser = user.sub?.startsWith('auth0|')

    const payload: UserCreatePayload = {
      auth_zero_user_id: user.sub ?? '',
      auth_zero_email: user.email ?? '',
      name: !isAuth0DBUser && user.name ? user.name : null,
      stripe_customer_id: '',
      stripe_business_name: '',
      stripe_business_website: '',
      stripe_business_bank_account_last4: '',
      notification_preferences_mapping: {
        should_notify_payment_received: true,
        should_notify_payment_failed: true,
        should_notify_membership_renewed: true,
        should_notify_membership_canceled: true,
        should_notify_payout_processed: true,
        should_notify_weekly_reports: true,
        should_notify_chat_assistant: true,
        should_notify_gopay_news: false
      }
    }

    try {
      const token = await getAccessTokenSilently({
        authorizationParams: {
          scope: 'openid profile email'
        }
      })

      const response = await fetch('http://localhost:8080/api/users', {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json' 
        },
        body: JSON.stringify(payload),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to create user')
      }

      return data
    } catch (error) {
      console.error('Error creating user:', error)
      toast.error('Failed to create user account. Please try again.', {
        duration: 3000,
        position: 'top-right',
        style: {
          background: '#ffffff',
          color: '#111827',
          padding: '12px 16px',
          borderRadius: '6px',
          fontSize: '12px',
          boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
        },
      })
      hasCreatedUser.current = false
    }
  }

  return { createUser }
} 