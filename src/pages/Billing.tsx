import { useState, useEffect, useCallback } from 'react'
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
import { useProject } from '../contexts/ProjectContext'
import { isCompletedStatus, mapStatusToLifecycleStage, getStageIndex } from '../utils/projectStatus'
import { API_BASE_URL, toastStyles } from '../utils/constants'

interface PaymentMethod {
  type: 'card'
  cardNumber: string
  expiryMonth: string
  expiryYear: string
  cvv: string
  name: string
}


interface Invoice {
  id: string
  date: Date
  amount: number
  status: 'paid' | 'pending' | 'failed'
  description: string
  invoiceNumber: string
  lineItems?: Array<{
    projectName: string
    amount: number
  }>
}

// Mock data
const mockServicePlan = {
  billingCycle: 'monthly',
  nextBillingDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
  status: 'active',
  autopay: true,
}

const mockInvoices: Invoice[] = [
  {
    id: 'inv_5c8d9e2f',
    date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    amount: 500.00,
    status: 'pending',
    description: 'Engineering Services',
    invoiceNumber: 'K7M9P2X4',
    lineItems: [
      { projectName: 'Project Alpha', amount: 250.00 },
      { projectName: 'Project Beta', amount: 250.00 },
    ],
  },
  {
    id: 'inv_3a7b4c8d',
    date: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
    amount: 500.00,
    status: 'failed',
    description: 'Engineering Services',
    invoiceNumber: 'R4N8Q1W6',
    lineItems: [
      { projectName: 'Project Alpha', amount: 250.00 },
      { projectName: 'Project Beta', amount: 250.00 },
    ],
  },
  {
    id: 'inv_7f3a2b1c',
    date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
    amount: 500.00,
    status: 'paid',
    description: 'Engineering Services',
    invoiceNumber: 'T3Y9B5H2',
    lineItems: [
      { projectName: 'Project Alpha', amount: 250.00 },
      { projectName: 'Project Beta', amount: 250.00 },
    ],
  },
  {
    id: 'inv_9d4e5f6a',
    date: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000),
    amount: 500.00,
    status: 'paid',
    description: 'Engineering Services',
    invoiceNumber: 'F8J4D7L9',
    lineItems: [
      { projectName: 'Project Alpha', amount: 250.00 },
      { projectName: 'Project Beta', amount: 250.00 },
    ],
  },
  {
    id: 'inv_2b8c9d1e',
    date: new Date(Date.now() - 75 * 24 * 60 * 60 * 1000),
    amount: 500.00,
    status: 'paid',
    description: 'Engineering Services',
    invoiceNumber: 'C6V3Z8A1',
    lineItems: [
      { projectName: 'Project Alpha', amount: 250.00 },
      { projectName: 'Project Beta', amount: 250.00 },
    ],
  },
  {
    id: 'inv_4a6f7b3c',
    date: new Date(Date.now() - 105 * 24 * 60 * 60 * 1000),
    amount: 500.00,
    status: 'paid',
    description: 'Engineering Services',
    invoiceNumber: 'S5G7M2K4',
    lineItems: [
      { projectName: 'Project Alpha', amount: 250.00 },
      { projectName: 'Project Beta', amount: 250.00 },
    ],
  },
]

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
    case 'pending':
      return `${baseClasses} bg-amber-50 text-amber-700 border border-amber-200`
    case 'failed':
      return `${baseClasses} bg-red-50 text-red-700 border border-red-200`
  }
}

export default function Billing() {
  const { selectedProject } = useProject()
  
  // Check if project is before "quoted" stage - redirect to overview if so (queued, assigned, scoped)
  const lifecycleStage = selectedProject ? mapStatusToLifecycleStage(selectedProject.status) : null
  const stageIndex = lifecycleStage ? getStageIndex(lifecycleStage) : -1
  // "quoted" is at index 3, so redirect if index < 3 (queued, assigned, scoped)
  const isBeforeQuoted = lifecycleStage && stageIndex < 3
  
  if (isBeforeQuoted) {
    return <Navigate to="/overview" replace />
  }
  
  const [servicePlan, setServicePlan] = useState(mockServicePlan)
  const [invoices] = useState<Invoice[]>(mockInvoices)
  
  // Determine if project is in completed status
  const isCompleted = isCompletedStatus(selectedProject?.status)
  
  // Mock infrastructure costs - these would come from the database
  const infrastructureCosts = [
    { name: 'Database', amount: 25.00 },
    { name: 'Authentication', amount: 15.00 },
    { name: 'Hosting', amount: 50.00 },
    { name: 'Billing Service', amount: 10.00 },
  ]
  const maintenanceCost = 250.00 // Flat maintenance/labor cost
  
  // Mock build costs for upfront payment
  const buildCosts = [
    { name: 'Design & Architecture', amount: 2000.00 },
    { name: 'Development', amount: 5000.00 },
    { name: 'Testing & QA', amount: 1000.00 },
    { name: 'Deployment Setup', amount: 500.00 },
  ]
  
  const monthlyTotal = infrastructureCosts.reduce((sum, cost) => sum + cost.amount, 0) + maintenanceCost
  const buildTotal = buildCosts.reduce((sum, cost) => sum + cost.amount, 0)
  const [isUpdatingPayment, setIsUpdatingPayment] = useState(false)
  const [showCardForm, setShowCardForm] = useState(false)
  const [cardData, setCardData] = useState<PaymentMethod>({
    type: 'card',
    cardNumber: '',
    expiryMonth: '',
    expiryYear: '',
    cvv: '',
    name: '',
  })
  const { getAccessTokenSilently } = useAuth0()
  const [savedCard, setSavedCard] = useState<{
    last4: string
    brand: string
    expiryMonth: number
    expiryYear: number
    paymentMethodId: string
  } | null>(null)
  const [isRemovingCard, setIsRemovingCard] = useState(false)
  const [isLoadingPaymentMethod, setIsLoadingPaymentMethod] = useState(true)
  const [isBuildPlanPaid, setIsBuildPlanPaid] = useState(false)
  const [isMaintenancePlanPaid, setIsMaintenancePlanPaid] = useState(false)

  // Fetch payment method details
  const fetchPaymentMethod = useCallback(async (paymentMethodId: string) => {
    try {
      const accessToken = await getAccessTokenSilently({
        authorizationParams: {
          audience: import.meta.env.VITE_AUTH0_AUDIENCE,
          scope: 'openid profile email',
        },
      })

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
        
        // Handle specific error cases
        if (response.status === 401) {
          throw new Error('Authentication required. Please log in again.')
        } else if (response.status === 500 && errorDetail.includes('Stripe is not configured')) {
          throw new Error('Payment processing is temporarily unavailable. Please contact support.')
        } else if (response.status === 404 && errorDetail.includes('Payment method not found')) {
          // Payment method not found - this is okay, just return null
          setSavedCard(null)
          return
        } else if (response.status === 400 && errorDetail.includes('Stripe error')) {
          // Invalid payment_method_id format - this is okay, just return null
          setSavedCard(null)
          return
        }
        
        throw new Error(errorDetail)
      }

      const data = await response.json()
      
      if (data.success && data.payment_method) {
        const pm = data.payment_method
        if (pm.type === 'card' && pm.card) {
          setSavedCard({
            last4: pm.card.last4,
            brand: pm.card.brand.charAt(0).toUpperCase() + pm.card.brand.slice(1),
            expiryMonth: pm.card.exp_month,
            expiryYear: pm.card.exp_year,
            paymentMethodId: pm.id,
          })
        }
      }
      } catch (error) {
        console.error('Error fetching payment method:', error)
        // Don't show error toast - payment method might not exist yet
        setSavedCard(null)
      }
    }, [getAccessTokenSilently])

  // Fetch project's payment method on mount
  useEffect(() => {
    const loadPaymentMethod = async () => {
      if (!selectedProject?.id) {
        setIsLoadingPaymentMethod(false)
        return
      }

      try {
        const accessToken = await getAccessTokenSilently({
          authorizationParams: {
            audience: import.meta.env.VITE_AUTH0_AUDIENCE,
            scope: 'openid profile email',
          },
        })

        // First, get the project to check if it has a payment_method_id
        const projectResponse = await fetch(`${API_BASE_URL}/api/projects/${selectedProject.id}`, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        })

        if (projectResponse.ok) {
          const projectData = await projectResponse.json()
          if (projectData.project?.payment_method_id) {
            await fetchPaymentMethod(projectData.project.payment_method_id)
          } else {
            setSavedCard(null)
          }
        }
      } catch (error) {
        console.error('Error loading payment method:', error)
        setSavedCard(null)
      } finally {
        setIsLoadingPaymentMethod(false)
      }
    }

    loadPaymentMethod()
  }, [selectedProject?.id, getAccessTokenSilently, fetchPaymentMethod])

  const handleDownloadInvoice = (_invoice: Invoice) => {
    // Simulate invoice download
    toast.success('Invoice downloaded', {
      duration: 5000,
      position: 'top-right',
      style: {
        background: '#ffffff',
        color: '#111827',
        padding: '12px 16px',
        borderRadius: '6px',
        fontSize: '12px',
        boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
      },
      icon: <CheckCircleIcon className="h-5 w-5 text-green-600" />,
    })
    // In a real implementation, this would download the PDF
  }

  const handleUpdatePaymentMethod = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!selectedProject?.id) {
      toast.error('No project selected', {
        duration: 5000,
        position: 'top-right',
        style: toastStyles,
        icon: <XCircleIcon className="h-5 w-5 text-red-600" />,
      })
      return
    }

    if (!cardData.cardNumber || !cardData.expiryMonth || !cardData.expiryYear || !cardData.cvv || !cardData.name) {
      toast.error('Please fill in all card details', {
        duration: 5000,
        position: 'top-right',
        style: toastStyles,
        icon: <XCircleIcon className="h-5 w-5 text-red-600" />,
      })
      return
    }

    setIsUpdatingPayment(true)

    try {
      const accessToken = await getAccessTokenSilently({
        authorizationParams: {
          audience: import.meta.env.VITE_AUTH0_AUDIENCE,
          scope: 'openid profile email',
        },
      })

      // Prepare card data for API
      const cardNumber = cardData.cardNumber.replace(/\s/g, '') // Remove spaces
      const requestBody = {
        cardholder_name: cardData.name,
        card_number: cardNumber,
        exp_month: parseInt(cardData.expiryMonth),
        exp_year: parseInt(cardData.expiryYear),
        cvc: cardData.cvv,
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
        } else if (response.status === 400 && errorDetail.includes('Stripe error')) {
          // Extract the actual Stripe error message
          const stripeError = errorDetail.replace('Stripe error: ', '')
          throw new Error(stripeError || 'Invalid card details. Please check your card information and try again.')
        } else if (response.status === 500 && errorDetail.includes('Failed to update project')) {
          throw new Error('Failed to save payment method. Please try again or contact support.')
        }
        
        throw new Error(errorDetail)
      }

      const data = await response.json()
      
      if (data.success && data.payment_method) {
        const pm = data.payment_method
        if (pm.type === 'card' && pm.card) {
          setSavedCard({
            last4: pm.card.last4,
            brand: pm.card.brand.charAt(0).toUpperCase() + pm.card.brand.slice(1),
            expiryMonth: pm.card.exp_month,
            expiryYear: pm.card.exp_year,
            paymentMethodId: pm.id,
          })
        }
      }

      setCardData({
        type: 'card',
        cardNumber: '',
        expiryMonth: '',
        expiryYear: '',
        cvv: '',
        name: '',
      })
      setShowCardForm(false)
      
      toast.success('Payment method updated', {
        duration: 5000,
        position: 'top-right',
        style: toastStyles,
        icon: <CheckCircleIcon className="h-5 w-5 text-green-600" />,
      })
    } catch (error) {
      console.error('Error updating payment method:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to update payment method. Please try again.', {
        duration: 5000,
        position: 'top-right',
        style: toastStyles,
        icon: <XCircleIcon className="h-5 w-5 text-red-600" />,
      })
    } finally {
      setIsUpdatingPayment(false)
    }
  }

  const handleToggleAutopay = async () => {
    setServicePlan((prev) => {
      const newAutopay = !prev.autopay
      toast.success(`Autopay ${newAutopay ? 'enabled' : 'disabled'}`, {
        duration: 5000,
        position: 'top-right',
        style: {
          background: '#ffffff',
          color: '#111827',
          padding: '12px 16px',
          borderRadius: '6px',
          fontSize: '12px',
          boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
        },
        icon: <CheckCircleIcon className="h-5 w-5 text-green-600" />,
      })
      return { ...prev, autopay: newAutopay }
    })
  }

  const handleRemoveCard = async () => {
    if (!savedCard || !selectedProject?.id) return

    // Confirm removal
    if (!confirm('Are you sure you want to remove this payment method? You will need to add a new card to continue billing.')) {
      return
    }

    setIsRemovingCard(true)

    try {
      const accessToken = await getAccessTokenSilently({
        authorizationParams: {
          audience: import.meta.env.VITE_AUTH0_AUDIENCE,
          scope: 'openid profile email',
        },
      })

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
      
      toast.success('Payment method removed', {
        duration: 5000,
        position: 'top-right',
        style: toastStyles,
        icon: <CheckCircleIcon className="h-5 w-5 text-green-600" />,
      })
    } catch (error) {
      console.error('Error removing payment method:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to remove payment method. Please try again.', {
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
        <p className="mt-1 text-sm text-gray-500">
          Manage your subscription, payment methods, and billing history
        </p>
      </div>

      {/* Build Plan / Maintenance Plan and Payment Method */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Build Plan (Pre-Start) or Maintenance Plan (Completed) */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-4 md:px-8 py-4 md:py-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
            <h2 className="text-xl font-semibold text-gray-900">
              {isCompleted ? 'Maintenance Plan' : 'Build Plan'}
            </h2>
          </div>
          <div className="p-4 md:p-8">
            <div className="space-y-6">
              {isCompleted ? (
                  <>
                    <div>
                      <div className="flex items-baseline space-x-3 mb-1">
                        <span className="text-4xl font-bold text-gray-900 tracking-tight">
                          {formatCurrency(monthlyTotal)}
                        </span>
                        <span className="text-base text-gray-500 font-medium">per month</span>
                      </div>
                      <p className="text-sm text-gray-500 mt-2">
                        Total for <span className="font-semibold text-gray-900">{selectedProject?.name || 'this project'}</span>
                      </p>
                    </div>

                    {/* Platform Services */}
                    <div className="pt-4 border-t border-gray-100">
                      <h3 className="text-sm font-semibold text-gray-900 mb-3">Platform Services</h3>
                      <div className="space-y-2">
                        {infrastructureCosts.map((cost, index) => (
                          <div key={index} className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded-lg">
                            <span className="text-xs text-gray-700">{cost.name}</span>
                            <span className="text-xs font-semibold text-gray-900">{formatCurrency(cost.amount)}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Engineering & Support */}
                    <div className="pt-4 border-t border-gray-100">
                      <div className="flex items-center justify-between py-2 px-3 bg-primary-50 rounded-lg">
                        <span className="text-sm font-semibold text-gray-900">Engineering & Support</span>
                        <span className="text-sm font-bold text-primary-700">{formatCurrency(maintenanceCost)}</span>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <div className="flex items-baseline space-x-3 mb-1">
                        <span className="text-4xl font-bold text-gray-900 tracking-tight">
                          {formatCurrency(buildTotal)}
                        </span>
                        <span className="text-base text-gray-500 font-medium">one-time</span>
                      </div>
                      <p className="text-sm text-gray-500 mt-2">
                        Total upfront cost for <span className="font-semibold text-gray-900">{selectedProject?.name || 'this project'}</span>
                      </p>
                    </div>

                    {/* Build Costs */}
                    <div className="pt-4 border-t border-gray-100">
                      <h3 className="text-sm font-semibold text-gray-900 mb-3">Build Breakdown</h3>
                      <div className="space-y-2">
                        {buildCosts.map((cost, index) => (
                          <div key={index} className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded-lg">
                            <span className="text-xs text-gray-700">{cost.name}</span>
                            <span className="text-xs font-semibold text-gray-900">{formatCurrency(cost.amount)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                      <div className="flex-1" />
                      {isBuildPlanPaid ? (
                        <button
                          disabled
                          className="px-4 py-2.5 bg-emerald-500 text-white rounded-lg transition-colors text-sm font-semibold shadow-sm flex items-center space-x-2 cursor-default min-h-[44px]"
                        >
                          <CheckCircleIcon className="h-4 w-4" />
                          <span>Fully Paid</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => {
                            setIsBuildPlanPaid(true)
                            toast.success('Payment submitted', {
                              duration: 5000,
                              position: 'top-right',
                              style: {
                                background: '#ffffff',
                                color: '#111827',
                                padding: '12px 16px',
                                borderRadius: '6px',
                                fontSize: '12px',
                                boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
                              },
                              icon: <CheckCircleIcon className="h-5 w-5 text-green-600" />,
                            })
                          }}
                          className="px-4 py-2.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm font-semibold shadow-sm flex items-center space-x-2 min-h-[44px]"
                        >
                          <CurrencyDollarIcon className="h-4 w-4" />
                          <span>Pay Now</span>
                        </button>
                      )}
                    </div>
                  </>
                )}
              {isCompleted && (
                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <div className="flex items-center space-x-2.5 text-gray-600">
                    <CalendarIcon className="h-5 w-5 text-gray-400" />
                    <span className="text-sm">
                      Next Payment: <span className="font-semibold text-gray-900">{formatDate(servicePlan.nextBillingDate)}</span>
                    </span>
                  </div>
                </div>
              )}
              {isCompleted && (
                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <span className="text-sm font-medium text-gray-700">Autopay</span>
                  <button
                    onClick={handleToggleAutopay}
                    className={`relative inline-flex h-7 w-14 items-center rounded-full px-1 transition-colors duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 ${
                      servicePlan.autopay ? 'bg-emerald-500' : 'bg-gray-200'
                    }`}
                    role="switch"
                    aria-checked={servicePlan.autopay}
                  >
                    <span
                      className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-lg transition-transform duration-300 ease-in-out ${
                        servicePlan.autopay ? 'translate-x-[28px]' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              )}
              {isCompleted && !servicePlan.autopay && (
                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <div className="flex-1" />
                  {isMaintenancePlanPaid ? (
                    <button
                      disabled
                      className="px-4 py-2 bg-emerald-500 text-white rounded-lg transition-colors text-sm font-semibold shadow-sm flex items-center space-x-2 cursor-default"
                    >
                      <CheckCircleIcon className="h-4 w-4" />
                      <span>Paid</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        setIsMaintenancePlanPaid(true)
                        toast.success('Payment submitted', {
                          duration: 5000,
                          position: 'top-right',
                          style: {
                            background: '#ffffff',
                            color: '#111827',
                            padding: '12px 16px',
                            borderRadius: '6px',
                            fontSize: '12px',
                            boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
                          },
                          icon: <CheckCircleIcon className="h-5 w-5 text-green-600" />,
                        })
                      }}
                      className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm font-semibold shadow-sm flex items-center space-x-2"
                    >
                      <CurrencyDollarIcon className="h-4 w-4" />
                      <span>Pay Now</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Payment Method */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-8 py-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">Payment Method</h2>
            {!showCardForm && savedCard && (
              <button
                onClick={() => setShowCardForm(true)}
                className="flex items-center space-x-1.5 text-sm text-primary-600 hover:text-primary-700 font-semibold transition-colors"
              >
                <PencilIcon className="h-4 w-4" />
                <span>Update Card</span>
              </button>
            )}
            {!showCardForm && !savedCard && (
              <button
                onClick={() => setShowCardForm(true)}
                className="text-sm text-primary-600 hover:text-primary-700 font-semibold transition-colors"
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
          <form onSubmit={handleUpdatePaymentMethod} className="space-y-5">
            <div>
              <label htmlFor="cardName" className="block text-sm font-semibold text-gray-700 mb-2">
                Cardholder Name
              </label>
              <input
                type="text"
                id="cardName"
                value={cardData.name}
                onChange={(e) => setCardData((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="John Doe"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors bg-white"
                required
              />
            </div>
            <div>
              <label htmlFor="cardNumber" className="block text-sm font-semibold text-gray-700 mb-2">
                Card Number
              </label>
              <input
                type="text"
                id="cardNumber"
                value={cardData.cardNumber}
                onChange={(e) => {
                  const value = e.target.value.replace(/\s/g, '').replace(/\D/g, '')
                  if (value.length <= 16) {
                    setCardData((prev) => ({ ...prev, cardNumber: value }))
                  }
                }}
                placeholder="4242 4242 4242 4242"
                maxLength={16}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors font-mono bg-white"
                required
              />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="col-span-2">
                <label htmlFor="expiryMonth" className="block text-sm font-semibold text-gray-700 mb-2">
                  Expiry Date
                </label>
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    id="expiryMonth"
                    value={cardData.expiryMonth}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '')
                      if (value.length <= 2) {
                        setCardData((prev) => ({ ...prev, expiryMonth: value }))
                      }
                    }}
                    placeholder="MM"
                    maxLength={2}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors bg-white"
                    required
                  />
                  <span className="text-gray-400 font-medium">/</span>
                  <input
                    type="text"
                    id="expiryYear"
                    value={cardData.expiryYear}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '')
                      if (value.length <= 4) {
                        setCardData((prev) => ({ ...prev, expiryYear: value }))
                      }
                    }}
                    placeholder="YYYY"
                    maxLength={4}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors bg-white"
                    required
                  />
                </div>
              </div>
              <div>
                <label htmlFor="cvv" className="block text-sm font-semibold text-gray-700 mb-2">
                  CVV
                </label>
                <input
                  type="text"
                  id="cvv"
                  value={cardData.cvv}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '')
                    if (value.length <= 4) {
                      setCardData((prev) => ({ ...prev, cvv: value }))
                    }
                  }}
                  placeholder="123"
                  maxLength={4}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors bg-white"
                  required
                />
              </div>
            </div>
            <div className="flex items-center space-x-3 pt-2">
              <button
                type="submit"
                disabled={isUpdatingPayment}
                className="px-6 py-2.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-semibold shadow-sm"
              >
                {isUpdatingPayment ? 'Saving...' : 'Save Card'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowCardForm(false)
                  setCardData({
                    type: 'card',
                    cardNumber: '',
                    expiryMonth: '',
                    expiryYear: '',
                    cvv: '',
                    name: '',
                  })
                }}
                className="px-6 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-semibold"
              >
                Cancel
              </button>
            </div>
            </form>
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
                  className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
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
          {invoices.length === 0 ? (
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
                      <p className="text-sm font-semibold text-gray-900 mb-1">{invoice.description}</p>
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
                      className="p-2 text-gray-400 hover:text-primary-600 rounded-lg hover:bg-primary-50 transition-colors flex-shrink-0"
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
