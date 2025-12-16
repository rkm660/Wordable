import { useState, useEffect, useCallback, useRef } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth0 } from '@auth0/auth0-react'
import {
  CreditCardIcon,
  ArrowDownTrayIcon,
  CalendarIcon,
  BanknotesIcon,
  CurrencyDollarIcon,
  CheckCircleIcon,
  XCircleIcon,
  TrashIcon,
  PencilIcon,
} from '@heroicons/react/24/outline'
import { toast } from 'react-hot-toast'
import { loadStripe } from '@stripe/stripe-js'
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js'
import { useProject } from '../contexts/ProjectContext'
import { mapStatusToLifecycleStage, getStageIndex } from '../utils/projectStatus'
import { API_BASE_URL, toastStyles } from '../utils/constants'

const stripePublishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || import.meta.env.VITE_STRIPE_SECRET_KEY
if (!stripePublishableKey) {
  console.warn('Stripe publishable key not found. Please set VITE_STRIPE_PUBLISHABLE_KEY or VITE_STRIPE_SECRET_KEY in your environment variables.')
}
const stripePromise = stripePublishableKey ? loadStripe(stripePublishableKey) : null

// API Invoice response type
interface ApiInvoice {
  id: string
  number: string
  status: 'paid' | 'pending' | 'failed' | 'draft' | 'open' | 'void'
  amount_due: number
  amount_paid: number
  total: number
  currency: string
  description: string
  created: string
  due_date: string
  hosted_invoice_url: string | null
  invoice_pdf: string | null
  line_items: Array<{
    description: string
    amount: number
    category: string | null
  }>
}

interface Invoice {
  id: string
  date: Date
  amount: number
  status: 'paid' | 'pending' | 'open' | 'failed'
  description: string
  invoiceNumber: string
  invoicePdf: string | null
  hostedInvoiceUrl: string | null
  lineItems?: Array<{
    description: string
    amount: number
    category: string | null
  }>
}

interface SubscriptionItem {
  product_name: string
  category: string
  amount: number
}

interface Subscription {
  id: string
  status: string
  current_period_end: string
  items: SubscriptionItem[]
  open_invoice_url: string | null
}

interface BillingSchema {
  id: number
  invoice_title: string
  invoice_description: string
  frequency: 'one-time' | 'monthly'
  summary_title: string
  active_invoice_id: string | null
}

function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount)
}

function getStatusBadge(status: Invoice['status']) {
  const baseClasses = 'inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold'
  switch (status) {
    case 'paid':
      return `${baseClasses} bg-emerald-50 text-emerald-700 border border-emerald-200`
    case 'open':
      return `${baseClasses} bg-blue-50 text-blue-700 border border-blue-200`
    case 'pending':
      return `${baseClasses} bg-amber-50 text-amber-700 border border-amber-200`
    case 'failed':
      return `${baseClasses} bg-red-50 text-red-700 border border-red-200`
  }
}

// Stripe Elements form component
function PaymentForm({ 
  onSuccess, 
  onCancel, 
  isSubmitting 
}: { 
  onSuccess: (paymentMethodId: string) => void
  onCancel: () => void
  isSubmitting: boolean
}) {
  const stripe = useStripe()
  const elements = useElements()
  const [cardholderName, setCardholderName] = useState('')
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!stripe || !elements) {
      setError('Stripe is not configured. Please check your environment variables and ensure VITE_STRIPE_PUBLISHABLE_KEY is set.')
      return
    }

    if (!cardholderName.trim()) {
      setError('Please enter the cardholder name.')
      return
    }

    const cardElement = elements.getElement(CardElement)
    if (!cardElement) {
      setError('Card element not found. Please refresh the page.')
      return
    }

    try {
      const { error: createError, paymentMethod } = await stripe.createPaymentMethod({
        type: 'card',
        card: cardElement,
        billing_details: {
          name: cardholderName,
        },
      })

      if (createError) {
        setError(createError.message || 'Failed to create payment method.')
        return
      }

      if (!paymentMethod) {
        setError('Failed to create payment method. Please try again.')
        return
      }

      onSuccess(paymentMethod.id)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="cardholderName" className="block text-sm font-semibold text-gray-700 mb-2">
          Cardholder Name
        </label>
        <input
          type="text"
          id="cardholderName"
          value={cardholderName}
          onChange={(e) => setCardholderName(e.target.value)}
          placeholder="John Doe"
          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors bg-white"
          required
        />
      </div>
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Card Details
        </label>
        <div className="px-4 py-2.5 border border-gray-300 rounded-lg bg-white focus-within:ring-2 focus-within:ring-primary-500 focus-within:border-primary-500 transition-colors">
          <CardElement
            options={{
              style: {
                base: {
                  fontSize: '14px',
                  color: '#111827',
                  '::placeholder': {
                    color: '#9CA3AF',
                  },
                },
                invalid: {
                  color: '#EF4444',
                },
              },
            }}
          />
        </div>
      </div>
      {error && (
        <div className="text-sm text-red-600 flex items-center space-x-1">
          <XCircleIcon className="h-4 w-4" />
          <span>{error}</span>
        </div>
      )}
      <div className="flex items-center space-x-3 pt-2">
        <button
          type="submit"
          disabled={isSubmitting || !stripe}
          className="flex-1 px-4 py-2.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm font-semibold shadow-sm disabled:opacity-50 disabled:cursor-not-allowed min-h-[44px]"
        >
          {isSubmitting ? 'Processing...' : 'Save Card'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="px-4 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed min-h-[44px]"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}

export default function Billing() {
  const { selectedProject } = useProject()
  const { getAccessTokenSilently } = useAuth0()

  // Check if project is before "quoted" stage - redirect to overview if so
  const lifecycleStage = selectedProject ? mapStatusToLifecycleStage(selectedProject.status) : null
  const stageIndex = lifecycleStage ? getStageIndex(lifecycleStage) : -1
  const isBeforeQuoted = lifecycleStage && stageIndex < 3

  if (isBeforeQuoted) {
    return <Navigate to="/overview" replace />
  }

  // Cache for API responses (5 minute TTL)
  type SavedCard = {
    last4: string
    brand: string
    expiryMonth: number
    expiryYear: number
    paymentMethodId: string
  } | null

  type CacheData = Invoice[] | Subscription | BillingSchema[] | SavedCard | boolean | null
  const cacheRef = useRef<Map<string, { data: CacheData; timestamp: number }>>(new Map())
  const CACHE_TTL = 5 * 60 * 1000 // 5 minutes in milliseconds

  const getCacheKey = useCallback((projectId: number, endpoint: string) => `${projectId}-${endpoint}`, [])

  const getCachedData = useCallback(<T extends CacheData>(key: string): T | null => {
    const cached = cacheRef.current.get(key)
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      return cached.data as T
    }
    return null
  }, [])

  // Type-safe cache getters for specific endpoints
  const getCachedInvoices = useCallback((key: string): Invoice[] | null => {
    return getCachedData<Invoice[]>(key)
  }, [getCachedData])

  const getCachedSubscription = useCallback((key: string): Subscription | null => {
    return getCachedData<Subscription>(key)
  }, [getCachedData])

  const getCachedBillingSchemas = useCallback((key: string): BillingSchema[] | null => {
    return getCachedData<BillingSchema[]>(key)
  }, [getCachedData])

  const getCachedPaymentMethod = useCallback((key: string): SavedCard => {
    return getCachedData<SavedCard>(key) ?? null
  }, [getCachedData])

  const getCachedAutopay = useCallback((key: string): boolean | null => {
    return getCachedData<boolean>(key)
  }, [getCachedData])

  const setCachedData = useCallback((key: string, data: CacheData) => {
    cacheRef.current.set(key, { data, timestamp: Date.now() })
  }, [])

  // Helper function to get access token
  const getAccessToken = useCallback(async () => {
    return await getAccessTokenSilently({
      authorizationParams: {
        audience: import.meta.env.VITE_AUTH0_AUDIENCE,
        scope: 'openid profile email',
      },
    })
  }, [getAccessTokenSilently])

  // Helper function for API error handling
  const handleApiError = useCallback((error: unknown, defaultMessage: string) => {
    const message = error instanceof Error ? error.message : defaultMessage
    console.error(defaultMessage, error)
    return message
  }, [])

  // Helper function to transform payment method data
  const transformPaymentMethod = useCallback((pm: { type: string; card?: { last4: string; brand: string; exp_month: number; exp_year: number }; id: string }): SavedCard => {
    if (pm.type === 'card' && pm.card) {
      return {
        last4: pm.card.last4,
        brand: pm.card.brand.charAt(0).toUpperCase() + pm.card.brand.slice(1),
        expiryMonth: pm.card.exp_month,
        expiryYear: pm.card.exp_year,
        paymentMethodId: pm.id,
      }
    }
    return null
  }, [])

  // State: Billing data
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [isLoadingInvoices, setIsLoadingInvoices] = useState(true)
  const [subscription, setSubscription] = useState<Subscription | null>(null)
  const [isLoadingSubscription, setIsLoadingSubscription] = useState(true)
  const [billingSchemas, setBillingSchemas] = useState<BillingSchema[]>([])
  const [isLoadingBillingSchemas, setIsLoadingBillingSchemas] = useState(true)

  // State: Payment method
  const [savedCard, setSavedCard] = useState<SavedCard>(null)
  const [isLoadingPaymentMethod, setIsLoadingPaymentMethod] = useState(true)
  const [showCardForm, setShowCardForm] = useState(false)
  const [isUpdatingPayment, setIsUpdatingPayment] = useState(false)
  const [isRemovingCard, setIsRemovingCard] = useState(false)

  // State: Autopay
  const [autopay, setAutopay] = useState(false)
  const [isLoadingAutopay, setIsLoadingAutopay] = useState(false)

  // Find invoice using active_invoice_id from schema, or fallback to open/paid invoice
  const getInvoiceForSchema = (schema: BillingSchema) => {
    if (schema.active_invoice_id) {
      return invoices.find(inv => inv.id === schema.active_invoice_id)
    }
    return invoices.find(inv => inv.status === 'open' || inv.status === 'paid')
  }

  // Fetch payment method details
  const fetchPaymentMethod = useCallback(async (paymentMethodId: string) => {
    try {
      const accessToken = await getAccessToken()

      const response = await fetch(`${API_BASE_URL}/api/payment-method?payment_method_id=${paymentMethodId}`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        const errorDetail = errorData.detail || 'Failed to fetch payment method'
        
        if (response.status === 401) {
          throw new Error('Authentication required. Please log in again.')
        } else if (response.status === 500 && errorDetail.includes('Stripe is not configured')) {
          throw new Error('Payment processing is temporarily unavailable. Please contact support.')
        } else if (response.status === 404 && errorDetail.includes('Payment method not found')) {
          setSavedCard(null)
          return
        } else if (response.status === 400 && errorDetail.includes('Stripe error')) {
          setSavedCard(null)
          return
        }
        
        throw new Error(errorDetail)
      }

      const data = await response.json()
      
      if (data.success && data.payment_method) {
        const cardData = transformPaymentMethod(data.payment_method)
        if (cardData) {
          setSavedCard(cardData)
          // Cache payment method if we have a selected project
          if (selectedProject?.id) {
            const cacheKey = getCacheKey(selectedProject.id, 'payment-method')
            setCachedData(cacheKey, cardData)
          }
        }
      }
    } catch (error) {
      console.error('Error fetching payment method:', error)
      setSavedCard(null)
    }
    }, [getAccessToken, selectedProject?.id, getCacheKey, setCachedData, transformPaymentMethod])

  // Fetch project's payment method on mount
  useEffect(() => {
    const loadPaymentMethod = async () => {
      if (!selectedProject?.id) {
        setIsLoadingPaymentMethod(false)
        return
      }

      const cacheKey = getCacheKey(selectedProject.id, 'payment-method')
      const cachedData = getCachedPaymentMethod(cacheKey)
      
      if (cachedData !== null) {
        setSavedCard(cachedData)
        setIsLoadingPaymentMethod(false)
        return
      }

      try {
        const accessToken = await getAccessToken()

        const projectResponse = await fetch(`${API_BASE_URL}/api/projects/${selectedProject.id}`, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        })

        if (projectResponse.ok) {
          const projectData = await projectResponse.json()
          if (projectData.success && projectData.project?.payment_method_id) {
            await fetchPaymentMethod(projectData.project.payment_method_id)
            // Cache will be set in fetchPaymentMethod after successful fetch
          } else {
            setSavedCard(null)
            setCachedData(cacheKey, null)
          }
        } else {
          const errorData = await projectResponse.json().catch(() => ({}))
          const errorDetail = errorData.detail || 'Failed to fetch project'
          
          if (projectResponse.status === 401) {
            console.error('Authentication required:', errorDetail)
          } else if (projectResponse.status === 400 && errorDetail.includes('Token does not contain user ID')) {
            console.error('Authentication error:', errorDetail)
          } else if (projectResponse.status === 404) {
            console.error('Project not found:', errorDetail)
          } else if (projectResponse.status === 500) {
            console.error('Server error:', errorDetail)
          }
          
          setSavedCard(null)
          setCachedData(cacheKey, null)
        }
      } catch (error) {
        handleApiError(error, 'Error loading payment method:')
        setSavedCard(null)
        setCachedData(cacheKey, null)
      } finally {
        setIsLoadingPaymentMethod(false)
      }
    }

    loadPaymentMethod()
  }, [selectedProject?.id, getAccessToken, fetchPaymentMethod, getCacheKey, getCachedPaymentMethod, setCachedData])

  // Fetch invoices from API
  const fetchInvoices = useCallback(async () => {
    if (!selectedProject?.id) {
      setInvoices([])
      setIsLoadingInvoices(false)
      return
    }

    const cacheKey = getCacheKey(selectedProject.id, 'invoices')
    const cachedData = getCachedInvoices(cacheKey)
    
    if (cachedData) {
      setInvoices(cachedData)
      setIsLoadingInvoices(false)
      return
    }

    setIsLoadingInvoices(true)

    try {
      const accessToken = await getAccessToken()

      const response = await fetch(`${API_BASE_URL}/api/projects/${selectedProject.id}/invoices`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success && data.invoices) {
          // Map API invoices to frontend Invoice format, filtering out draft and void invoices
          const mappedInvoices: Invoice[] = data.invoices
            .filter((apiInvoice: ApiInvoice) => apiInvoice.status !== 'draft' && apiInvoice.status !== 'void')
            .map((apiInvoice: ApiInvoice) => {
              const statusMap: Record<string, 'paid' | 'pending' | 'open' | 'failed'> = {
                'paid': 'paid',
                'open': 'open',
                'pending': 'pending',
              }
              const status = statusMap[apiInvoice.status] || 'failed'

              return {
                id: apiInvoice.id,
                date: new Date(apiInvoice.created),
                amount: apiInvoice.total,
                status,
                description: apiInvoice.description,
                invoiceNumber: apiInvoice.number,
                invoicePdf: apiInvoice.invoice_pdf,
                hostedInvoiceUrl: apiInvoice.hosted_invoice_url,
                lineItems: apiInvoice.line_items?.map(item => ({
                  description: item.description,
                  amount: item.amount,
                  category: item.category,
                })),
              }
            })
          setInvoices(mappedInvoices)
          setCachedData(cacheKey, mappedInvoices)
        } else {
          setInvoices([])
          setCachedData(cacheKey, [])
        }
      } else {
        // Handle error responses
        const errorData = await response.json().catch(() => ({}))
        const errorDetail = errorData.detail || 'Failed to fetch invoices'
        
        if (response.status === 401) {
          console.error('Authentication required:', errorDetail)
        } else if (response.status === 404) {
          console.error('Project not found:', errorDetail)
        } else {
          console.error('Error fetching invoices:', errorDetail)
        }
        
        setInvoices([])
      }
    } catch (error) {
      handleApiError(error, 'Error fetching invoices:')
      setInvoices([])
    } finally {
      setIsLoadingInvoices(false)
    }
  }, [selectedProject?.id, getAccessToken, getCacheKey, getCachedInvoices, setCachedData])

  // Fetch subscription from API
  const fetchSubscription = useCallback(async () => {
    if (!selectedProject?.id) {
      setSubscription(null)
      setIsLoadingSubscription(false)
      return
    }

    const cacheKey = getCacheKey(selectedProject.id, 'subscription')
    const cachedData = getCachedSubscription(cacheKey)
    
    if (cachedData !== null) {
      setSubscription(cachedData)
      setIsLoadingSubscription(false)
      return
    }

    setIsLoadingSubscription(true)

    try {
      const accessToken = await getAccessToken()

      const response = await fetch(`${API_BASE_URL}/api/projects/${selectedProject.id}/subscription`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success && data.subscription) {
          setSubscription(data.subscription)
          setCachedData(cacheKey, data.subscription)
        } else {
          setSubscription(null)
          setCachedData(cacheKey, null)
        }
      } else {
        // Handle error responses
        const errorData = await response.json().catch(() => ({}))
        const errorDetail = errorData.detail || 'Failed to fetch subscription'
        
        if (response.status === 401) {
          console.error('Authentication required:', errorDetail)
        } else if (response.status === 404) {
          console.error('Project not found:', errorDetail)
        } else if (response.status === 400 && errorDetail.includes('Failed to retrieve subscription')) {
          console.error('Stripe error:', errorDetail)
        } else if (response.status === 500) {
          console.error('Payment processing unavailable:', errorDetail)
        }
        
        setSubscription(null)
      }
    } catch (error) {
      handleApiError(error, 'Error fetching subscription:')
      setSubscription(null)
    } finally {
      setIsLoadingSubscription(false)
    }
  }, [selectedProject?.id, getAccessToken, getCacheKey, getCachedSubscription, setCachedData])

  // Fetch invoices on mount and when project changes
  useEffect(() => {
    fetchInvoices()
  }, [fetchInvoices])

  // Fetch subscription when project changes
  useEffect(() => {
    fetchSubscription()
  }, [fetchSubscription])

  // Fetch autopay status
  const fetchAutopay = useCallback(async () => {
    if (!selectedProject?.id || !subscription) {
      setAutopay(false)
      return
    }

    const cacheKey = getCacheKey(selectedProject.id, 'autopay')
    const cachedData = getCachedAutopay(cacheKey)
    
    if (cachedData !== null && cachedData !== undefined) {
      setAutopay(cachedData)
      return
    }

    try {
      const accessToken = await getAccessToken()

      const response = await fetch(`${API_BASE_URL}/api/projects/${selectedProject.id}/subscription/autopay`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          const autopayValue = data.autopay_enabled || false
          setAutopay(autopayValue)
          setCachedData(cacheKey, autopayValue)
        }
      } else {
        // If autopay endpoint fails, default to false
        setAutopay(false)
        setCachedData(cacheKey, false)
      }
    } catch (error) {
      handleApiError(error, 'Error fetching autopay status:')
      setAutopay(false)
      setCachedData(cacheKey, false)
    }
  }, [selectedProject?.id, subscription, getAccessToken, getCacheKey, getCachedAutopay, setCachedData])

  // Fetch autopay status when subscription is available
  useEffect(() => {
    if (subscription) {
      fetchAutopay()
    } else {
      setAutopay(false)
    }
  }, [subscription, fetchAutopay])

  // Update autopay status with optimistic UI
  const handleToggleAutopay = async () => {
    if (!selectedProject?.id || !subscription) return

    const newAutopay = !autopay

    // Check if user is trying to enable autopay without a payment method
    if (newAutopay && !savedCard) {
      toast.error('Please add a payment method before enabling autopay', {
        duration: 5000,
        position: 'top-right',
        style: toastStyles,
        icon: <XCircleIcon className="h-5 w-5 text-red-600" />,
      })
      return
    }

    // Store previous state for potential revert
    const previousAutopay = autopay

    // Optimistically update UI immediately (no lag)
    setAutopay(newAutopay)
    setIsLoadingAutopay(true)

    try {
      const accessToken = await getAccessToken()

      const response = await fetch(`${API_BASE_URL}/api/projects/${selectedProject.id}/subscription/autopay`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ enabled: newAutopay }),
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          const autopayValue = data.autopay_enabled || false
          // Update with server response (in case it differs)
          setAutopay(autopayValue)
          // Update cache
          const cacheKey = getCacheKey(selectedProject.id, 'autopay')
          setCachedData(cacheKey, autopayValue)
          toast.success(`Autopay ${autopayValue ? 'enabled' : 'disabled'}`, {
            duration: 5000,
            position: 'top-right',
            style: toastStyles,
            icon: <CheckCircleIcon className="h-5 w-5 text-green-600" />,
          })
        } else {
          // Server returned success: false, revert
          setAutopay(previousAutopay)
          throw new Error('Failed to update autopay')
        }
      } else {
        const errorData = await response.json().catch(() => ({}))
        const errorDetail = errorData.detail || 'Failed to update autopay'
        throw new Error(errorDetail)
      }
    } catch (error) {
      // Revert to previous state on error
      setAutopay(previousAutopay)
      const errorMessage = handleApiError(error, 'Error updating autopay:')
      toast.error(errorMessage, {
        duration: 5000,
        position: 'top-right',
        style: toastStyles,
        icon: <XCircleIcon className="h-5 w-5 text-red-600" />,
      })
    } finally {
      setIsLoadingAutopay(false)
    }
  }

  // Fetch billing schemas from API
  const fetchBillingSchemas = useCallback(async () => {
    if (!selectedProject?.id) {
      setBillingSchemas([])
      setIsLoadingBillingSchemas(false)
      return
    }

    const cacheKey = getCacheKey(selectedProject.id, 'billing')
    const cachedData = getCachedBillingSchemas(cacheKey)
    
    if (cachedData) {
      setBillingSchemas(cachedData)
      setIsLoadingBillingSchemas(false)
      return
    }

    setIsLoadingBillingSchemas(true)

    try {
      const accessToken = await getAccessToken()

      const response = await fetch(`${API_BASE_URL}/api/projects/${selectedProject.id}/billing`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      })

      if (response.ok) {
        const data = await response.json()
        // API returns a single schema object or null
        // If invoice_title is empty, treat as no billing data
        let schemas: BillingSchema[] = []
        if (data && data.invoice_title && data.invoice_title.trim() !== '') {
          schemas = [data]
        }
        setBillingSchemas(schemas)
        setCachedData(cacheKey, schemas)
      } else {
        const errorData = await response.json().catch(() => ({}))
        const errorDetail = errorData.detail || 'Failed to fetch billing schema'
        
        if (response.status === 401) {
          console.error('Authentication required:', errorDetail)
        } else if (response.status === 404) {
          console.error('Project not found:', errorDetail)
        } else {
          console.error('Error fetching billing schema:', errorDetail)
        }
        
        setBillingSchemas([])
      }
    } catch (error) {
      console.error('Error fetching billing schema:', error)
      setBillingSchemas([])
    } finally {
      setIsLoadingBillingSchemas(false)
    }
  }, [selectedProject?.id, getAccessToken, getCacheKey, getCachedBillingSchemas, setCachedData])

  // Fetch billing schemas when project changes
  useEffect(() => {
    fetchBillingSchemas()
  }, [fetchBillingSchemas])

  const handleDownloadInvoice = (invoice: Invoice) => {
    const url = invoice.invoicePdf || invoice.hostedInvoiceUrl
    if (url) {
      window.open(url, '_blank')
      toast.success('Invoice opened', {
        duration: 5000,
        position: 'top-right',
        style: toastStyles,
        icon: <CheckCircleIcon className="h-5 w-5 text-green-600" />,
      })
    } else {
      toast.error('Invoice PDF not available', {
        duration: 5000,
        position: 'top-right',
        style: toastStyles,
        icon: <XCircleIcon className="h-5 w-5 text-red-600" />,
      })
    }
  }

  const handleUpdatePaymentMethod = async (paymentMethodId: string) => {
    if (!selectedProject?.id) {
      toast.error('No project selected', {
        duration: 5000,
        position: 'top-right',
        style: toastStyles,
        icon: <XCircleIcon className="h-5 w-5 text-red-600" />,
      })
      return
    }

    setIsUpdatingPayment(true)

    try {
      const accessToken = await getAccessToken()

      // Send only the payment_method_id to the backend
      const requestBody = {
        payment_method_id: paymentMethodId,
      }

      const response = await fetch(`${API_BASE_URL}/api/projects/${selectedProject.id}/payment-method`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        const errorDetail = errorData.detail || 'Failed to update payment method'
        
        // Handle specific error cases
        if (response.status === 401) {
          throw new Error('Authentication required. Please log in again.')
        } else if (response.status === 400 && errorDetail.includes('Token does not contain user ID')) {
          throw new Error('Authentication error. Please log out and log back in.')
        } else if (response.status === 404 && errorDetail.includes('Project not found')) {
          throw new Error('Project not found or you don\'t have permission to access it.')
        } else if (response.status === 500 && errorDetail.includes('Stripe is not configured')) {
          throw new Error('Payment processing is temporarily unavailable. Please contact support.')
        } else if (response.status === 400 && errorDetail.includes('Invalid payment method')) {
          throw new Error('Invalid payment method. Please try adding your card again.')
        }
        
        throw new Error(errorDetail)
      }

      const data = await response.json()
      
      if (data.success && data.payment_method) {
        const cardData = transformPaymentMethod(data.payment_method)
        if (cardData) {
          setSavedCard(cardData)
          // Update cache
          const cacheKey = getCacheKey(selectedProject.id, 'payment-method')
          setCachedData(cacheKey, cardData)
        }
      }

      setShowCardForm(false)

      toast.success('Payment method updated', {
        duration: 5000,
        position: 'top-right',
        style: toastStyles,
        icon: <CheckCircleIcon className="h-5 w-5 text-green-600" />,
      })
    } catch (error) {
      const errorMessage = handleApiError(error, 'Error updating payment method:')
      toast.error(errorMessage, {
        duration: 5000,
        position: 'top-right',
        style: toastStyles,
        icon: <XCircleIcon className="h-5 w-5 text-red-600" />,
      })
    } finally {
      setIsUpdatingPayment(false)
    }
  }

  const handleRemoveCard = async () => {
    if (!savedCard || !selectedProject?.id) return

    // Confirm removal
    if (!confirm('Are you sure you want to remove this payment method? You will need to add a new card to continue billing.')) {
      return
    }

    setIsRemovingCard(true)

    try {
      const accessToken = await getAccessToken()

      const response = await fetch(`${API_BASE_URL}/api/projects/${selectedProject.id}/payment-method`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        const errorDetail = errorData.detail || 'Failed to remove payment method'
        
        // Handle specific error cases
        if (response.status === 401) {
          throw new Error('Authentication required. Please log in again.')
        } else if (response.status === 400 && errorDetail.includes('Token does not contain user ID')) {
          throw new Error('Authentication error. Please log out and log back in.')
        } else if (response.status === 404 && errorDetail.includes('Project not found')) {
          throw new Error('Project not found or you don\'t have permission to access it.')
        } else if (response.status === 500 && errorDetail.includes('Failed to remove payment method')) {
          throw new Error('Failed to remove payment method. Please try again or contact support.')
        }
        
        throw new Error(errorDetail)
      }

      setSavedCard(null)
      // Invalidate payment method cache
      if (selectedProject?.id) {
        const cacheKey = getCacheKey(selectedProject.id, 'payment-method')
        setCachedData(cacheKey, null)
      }

      toast.success('Payment method removed', {
        duration: 5000,
        position: 'top-right',
        style: toastStyles,
        icon: <CheckCircleIcon className="h-5 w-5 text-green-600" />,
      })
    } catch (error) {
      const errorMessage = handleApiError(error, 'Error removing payment method:')
      toast.error(errorMessage, {
        duration: 5000,
        position: 'top-right',
        style: toastStyles,
        icon: <XCircleIcon className="h-5 w-5 text-red-600" />,
      })
    } finally {
      setIsRemovingCard(false)
    }
  }

  return (
    <div className="space-y-6 md:space-y-8 pb-6 md:pb-8">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Billing</h1>
        <p className="mt-1 text-sm text-gray-500 hidden md:block">
          Manage your payments, card on file, and billing history
        </p>
      </div>

      {/* Plans and Payment Method */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Plans Section */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          {isLoadingBillingSchemas || isLoadingInvoices || isLoadingSubscription ? (
            <>
              <div className="px-8 py-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
                <h2 className="text-xl font-semibold text-gray-900">Billing</h2>
              </div>
              <div className="p-4 md:p-8">
                <div className="text-center">
                  <p className="text-sm text-gray-500">Loading billing information...</p>
                </div>
              </div>
            </>
          ) : (() => {
            // Filter out schemas with empty invoice_title or canceled subscriptions
            const filteredSchemas = billingSchemas.filter((schema) => {
              // Filter out if invoice_title is empty
              if (!schema.invoice_title || schema.invoice_title.trim() === '') {
                return false
              }
              // For recurring payments (monthly), check if subscription is canceled
              if (schema.frequency === 'monthly') {
                // Filter out if subscription exists and status is 'canceled'
                return !(subscription?.status === 'canceled')
              }
              // Always show one-time payments with valid invoice_title
              return true
            })

            if (filteredSchemas.length === 0) {
              return (
                <>
                  <div className="px-8 py-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
                    <h2 className="text-xl font-semibold text-gray-900">Make Payment</h2>
                  </div>
                  <div className="p-4 md:p-8">
                    <div className="text-center">
                      <p className="text-sm text-gray-500">No billing information available.</p>
                    </div>
                  </div>
                </>
              )
            }

            return filteredSchemas.map((schema, schemaIndex) => {
                const isOneTime = schema.frequency === 'one-time'
                
                // Get the invoice for this schema using active_invoice_id
                const invoiceForSchema = isOneTime ? getInvoiceForSchema(schema) : null
                
                // Get items from Stripe based on frequency
                let items: Array<{ name: string; amount: number; category?: string }> = []
                let total = 0
                
                if (isOneTime) {
                  // Use invoice line items for one-time payments
                  items = invoiceForSchema?.lineItems?.map((item: { description: string; amount: number; category: string | null }) => ({
                    name: item.description,
                    amount: item.amount,
                    category: item.category || undefined,
                  })) || []
                  total = invoiceForSchema?.amount || 0
                } else {
                  // Use subscription items for recurring payments
                  if (subscription?.items) {
                    items = subscription.items.map(item => ({
                      name: item.product_name,
                      amount: item.amount,
                      category: item.category,
                    }))
                    total = subscription.items.reduce((sum, item) => sum + item.amount, 0)
                  }
                }
              
              // Group items by category (if available)
              const itemsByCategory = items.reduce((acc, item) => {
                const category = item.category || 'Other'
                if (!acc[category]) {
                  acc[category] = []
                }
                acc[category].push(item)
                return acc
              }, {} as Record<string, typeof items>)
              
              const categories = Object.keys(itemsByCategory)
              
              return (
                <div key={schemaIndex}>
                  <div className="px-8 py-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
                    <h2 className="text-xl font-semibold text-gray-900">{schema.invoice_title}</h2>
                  </div>
                  <div className="p-4 md:p-8">
                    <div className="space-y-6">
                      <div>
                        <div className="flex items-baseline space-x-3 mb-1">
                          <span className="text-4xl font-bold text-gray-900 tracking-tight">
                            {formatCurrency(total)}
                          </span>
                          <span className="text-base text-gray-500 font-medium">
                            {isOneTime ? 'one-time' : 'monthly'}
                          </span>
                        </div>
                        <p className="text-sm text-gray-500 mt-2">
                          {schema.invoice_description} for <span className="font-semibold text-gray-900">{selectedProject?.name || 'this project'}</span>
                        </p>
                      </div>

                      {/* Items by Category */}
                      {items.length > 0 ? (
                        <div className="pt-4 border-t border-gray-100">
                          <h3 className="text-sm font-semibold text-gray-900 mb-3">{schema.summary_title}</h3>
                          {categories.length > 0 ? (
                            <>
                              {/* Platform Services */}
                              {itemsByCategory['Platform Services'] && itemsByCategory['Platform Services'].length > 0 && (
                                <div className="mb-4">
                                  <div className="space-y-2">
                                    {itemsByCategory['Platform Services'].map((item, itemIndex) => (
                                      <div key={itemIndex} className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded-lg">
                                        <span className="text-xs text-gray-700">{item.name}</span>
                                        <span className="text-xs font-semibold text-gray-900">{formatCurrency(item.amount)}</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                              
                              {/* Engineering Services */}
                              {itemsByCategory['Engineering Services'] && itemsByCategory['Engineering Services'].length > 0 && (
                                <div className="pt-4 border-t border-gray-100">
                                  <div className="space-y-2">
                                    {itemsByCategory['Engineering Services'].map((item, itemIndex) => (
                                      <div key={itemIndex} className="flex items-center justify-between py-2 px-3 bg-primary-50 rounded-lg">
                                        <span className="text-sm font-semibold text-gray-900">{item.name}</span>
                                        <span className="text-sm font-bold text-primary-700">
                                          {formatCurrency(item.amount)}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                              
                              {/* Other categories (if any) */}
                              {categories.filter(cat => cat !== 'Platform Services' && cat !== 'Engineering Services').map((category, catIndex) => {
                                const categoryItems = itemsByCategory[category]
                                return (
                                  <div key={catIndex} className={catIndex > 0 || itemsByCategory['Platform Services'] || itemsByCategory['Engineering Services'] ? 'mt-4 pt-4 border-t border-gray-100' : ''}>
                                    {categoryItems.length > 1 ? (
                                      <>
                                        <h4 className="text-xs font-medium text-gray-600 mb-2">{category}</h4>
                                        <div className="space-y-2">
                                          {categoryItems.map((item, itemIndex) => (
                                            <div key={itemIndex} className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded-lg">
                                              <span className="text-xs text-gray-700">{item.name}</span>
                                              <span className="text-xs font-semibold text-gray-900">{formatCurrency(item.amount)}</span>
                                            </div>
                                          ))}
                                        </div>
                                      </>
                                    ) : (
                                      <div className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded-lg">
                                        <span className="text-xs font-semibold text-gray-900">{categoryItems[0].name}</span>
                                        <span className="text-xs font-bold text-gray-900">
                                          {formatCurrency(categoryItems[0].amount)}
                                        </span>
                                      </div>
                                    )}
                                  </div>
                                )
                              })}
                            </>
                          ) : items.length > 0 ? (
                            // If no categories, show items flat
                            <div className="space-y-2">
                              {items.map((item, itemIndex) => (
                                <div key={itemIndex} className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded-lg">
                                  <span className="text-xs text-gray-700">{item.name}</span>
                                  <span className="text-xs font-semibold text-gray-900">{formatCurrency(item.amount)}</span>
                                </div>
                              ))}
                            </div>
                          ) : null}
                        </div>
                      ) : (
                        <div className="pt-4 border-t border-gray-100">
                          <p className="text-sm text-gray-500">No items available.</p>
                        </div>
                      )}

                      {/* Payment Button for one-time payments */}
                      {isOneTime && (
                        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                          {invoiceForSchema?.status === 'paid' ? (
                            <div className="flex items-center space-x-2 px-4 py-2.5 bg-emerald-50 border border-emerald-200 rounded-lg">
                              <CheckCircleIcon className="h-5 w-5 text-emerald-600 flex-shrink-0" />
                              <span className="text-sm font-semibold text-emerald-700">All settled up</span>
                            </div>
                          ) : invoiceForSchema?.hostedInvoiceUrl ? (
                            <>
                              <div className="flex-1" />
                              <a
                                href={invoiceForSchema.hostedInvoiceUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-4 py-2.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm font-semibold shadow-sm flex items-center space-x-2 min-h-[44px]"
                              >
                                <CurrencyDollarIcon className="h-4 w-4" />
                                <span>Pay Now</span>
                              </a>
                            </>
                          ) : (
                            <>
                              <div className="flex-1" />
                              <button
                                disabled
                                className="px-4 py-2.5 bg-gray-300 text-gray-500 rounded-lg cursor-not-allowed text-sm font-semibold shadow-sm flex items-center space-x-2 min-h-[44px]"
                              >
                                <CurrencyDollarIcon className="h-4 w-4" />
                                <span>Pay Now</span>
                              </button>
                            </>
                          )}
                        </div>
                      )}

                      {/* Maintenance Plan specific features */}
                      {!isOneTime && (
                        <>
                          {subscription && subscription.current_period_end && (
                            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                              <div className="flex items-center space-x-2.5 text-gray-600">
                                <CalendarIcon className="h-5 w-5 text-gray-400" />
                                <span className="text-sm">
                                  Next Payment: <span className="font-semibold text-gray-900">{formatDate(new Date(subscription.current_period_end))}</span>
                                </span>
                              </div>
                            </div>
                          )}

                          {/* Autopay Toggle */}
                          {subscription && (
                            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                              <span className="text-sm font-medium text-gray-700">Autopay</span>
                              <button
                                onClick={handleToggleAutopay}
                                disabled={isLoadingAutopay}
                                className={`relative inline-flex h-7 w-14 items-center rounded-full px-1 transition-colors duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ${
                                  autopay ? 'bg-emerald-500' : 'bg-gray-200'
                                }`}
                                role="switch"
                                aria-checked={autopay}
                              >
                                <span
                                  className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-lg transition-transform duration-300 ease-in-out ${
                                    autopay ? 'translate-x-[28px]' : 'translate-x-0'
                                  }`}
                                />
                              </button>
                            </div>
                          )}

                          {/* Payment Button for recurring payments */}
                          {subscription && (
                            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                              {subscription.open_invoice_url ? (
                                <>
                                  <div className="flex-1" />
                                  <a
                                    href={subscription.open_invoice_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-4 py-2.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm font-semibold shadow-sm flex items-center space-x-2 min-h-[44px]"
                                  >
                                    <CurrencyDollarIcon className="h-4 w-4" />
                                    <span>Pay Now</span>
                                  </a>
                                </>
                              ) : (
                                <div className="flex items-center space-x-2 px-4 py-2.5 bg-emerald-50 border border-emerald-200 rounded-lg">
                                  <CheckCircleIcon className="h-5 w-5 text-emerald-600 flex-shrink-0" />
                                  <span className="text-sm font-semibold text-emerald-700">All settled up</span>
                                </div>
                              )}
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              )
            })
          })()}
        </div>

        {/* Payment Method */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-8 py-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">Payment Method</h2>
            {!showCardForm && savedCard && (
              <button
                onClick={() => setShowCardForm(true)}
                className="bg-transparent flex items-center space-x-1.5 text-sm text-primary-600 hover:text-primary-700 font-semibold transition-colors"
              >
                <PencilIcon className="h-4 w-4" />
                <span>Update Card</span>
              </button>
            )}
            {!showCardForm && !savedCard && (
              <button
                onClick={() => setShowCardForm(true)}
                className="bg-transparent text-sm text-primary-600 hover:text-primary-700 font-semibold transition-colors"
              >
                Add Card
              </button>
            )}
            </div>
          </div>
          <div className="p-4 md:p-8">
            {isLoadingPaymentMethod ? (
            <div className="flex items-center justify-center py-12">
              <p className="text-sm text-gray-500">Loading payment method...</p>
            </div>
          ) : showCardForm ? (
            stripePublishableKey ? (
              <Elements stripe={stripePromise}>
                <PaymentForm
                  onSuccess={handleUpdatePaymentMethod}
                  onCancel={() => setShowCardForm(false)}
                  isSubmitting={isUpdatingPayment}
                />
              </Elements>
            ) : (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-800 font-semibold mb-2">Stripe Not Configured</p>
                <p className="text-sm text-red-700">
                  Please set <code className="bg-red-100 px-1 rounded">VITE_STRIPE_PUBLISHABLE_KEY</code> or <code className="bg-red-100 px-1 rounded">VITE_STRIPE_SECRET_KEY</code> in your environment variables.
                  <br />
                  <span className="text-xs text-red-600 mt-1 block">Note: Use the PUBLISHABLE key (pk_test_...) for frontend, not the secret key (sk_test_...)</span>
                  <br />
                  Get your publishable key from{' '}
                  <a 
                    href="https://dashboard.stripe.com/test/apikeys" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="underline font-semibold"
                  >
                    Stripe Dashboard → Developers → API keys
                  </a>
                </p>
              </div>
            )
          ) : savedCard ? (
            <div className="space-y-4">
              <div className="flex justify-center">
                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 w-full max-w-md aspect-[1.585/1] p-6 text-white shadow-xl">
                  <div className="absolute top-0 right-0 w-40 h-40 bg-white opacity-5 rounded-full -mr-20 -mt-20"></div>
                  <div className="absolute bottom-0 left-0 w-32 h-32 bg-white opacity-5 rounded-full -ml-16 -mb-16"></div>
                  <div className="relative h-full flex flex-col justify-between">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-9 bg-white/20 rounded flex items-center justify-center">
                          <div className="w-8 h-6 bg-gradient-to-br from-amber-400 to-amber-600 rounded-sm"></div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-white/60 uppercase tracking-wider font-medium mb-1">{savedCard.brand}</p>
                      </div>
                    </div>
                    <div className="mb-4">
                      <p className="text-2xl font-mono tracking-[0.2em] font-semibold mb-1">
                        •••• •••• •••• {savedCard.last4}
                      </p>
                    </div>
                    <div className="flex items-end justify-between">
                      <div>
                        <p className="text-xs text-white/60 uppercase tracking-wider font-medium mb-1">Expires</p>
                        <p className="text-base font-semibold">{String(savedCard.expiryMonth).padStart(2, '0')}/{savedCard.expiryYear}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-white/60 uppercase tracking-wider font-medium mb-1">Cardholder</p>
                        <p className="text-sm font-semibold">•••• ••••</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex justify-center">
                <button
                  onClick={handleRemoveCard}
                  disabled={isRemovingCard}
                  className="bg-white flex items-center space-x-2 px-4 py-2 text-sm font-medium text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <TrashIcon className="h-4 w-4" />
                  <span>{isRemovingCard ? 'Removing...' : 'Remove Card'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="p-8 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50 text-center">
              <CreditCardIcon className="h-12 w-12 text-gray-400 mx-auto mb-3" />
              <p className="text-sm font-medium text-gray-500">No payment method on file</p>
            </div>
          )}
          </div>
        </div>
      </div>

      {/* Billing History */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-8 py-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
          <h2 className="text-xl font-semibold text-gray-900">Billing History</h2>
          <p className="text-sm text-gray-500 mt-1.5">
            View and download your past invoices
          </p>
        </div>
        <div className="divide-y divide-gray-100">
          {isLoadingInvoices ? (
            <div className="p-12 text-center">
              <p className="text-sm text-gray-500">Loading invoices...</p>
            </div>
          ) : invoices.length === 0 ? (
            <div className="p-12 text-center">
              <BanknotesIcon className="h-14 w-14 text-gray-300 mx-auto mb-4" />
              <p className="text-sm font-medium text-gray-500">No invoices yet</p>
            </div>
          ) : (
            invoices.map((invoice) => (
              <div
                key={invoice.id}
                className="px-8 py-5 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-6 flex-1 min-w-0">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 text-xs text-gray-500">
                        <span className="font-mono">{invoice.invoiceNumber}</span>
                        <span>•</span>
                        <span>{formatDate(invoice.date)}</span>
                      </div>
                    </div>
                    <span className={getStatusBadge(invoice.status)}>
                      {invoice.status}
                    </span>
                  </div>
                  <div className="flex items-center space-x-6 ml-6">
                    <span className="text-lg font-bold text-gray-900 min-w-[80px] text-right">
                      {formatCurrency(invoice.amount)}
                    </span>
                    <button
                      onClick={() => handleDownloadInvoice(invoice)}
                      className="p-2 bg-transparent text-gray-400 hover:text-primary-600 rounded-lg hover:bg-primary-50 transition-colors flex-shrink-0"
                      title="Download invoice"
                    >
                      <ArrowDownTrayIcon className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
