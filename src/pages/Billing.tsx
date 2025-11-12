import { useState } from 'react'
import {
  CreditCardIcon,
  CheckCircleIcon,
  ArrowDownTrayIcon,
  CalendarIcon,
  BanknotesIcon,
} from '@heroicons/react/24/outline'
import { toast } from 'react-hot-toast'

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
}

// Mock data
const mockServicePlan = {
  billingCycle: 'monthly',
  amount: 250.00,
  nextBillingDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
  status: 'active',
  autopay: true,
}

const mockInvoices: Invoice[] = [
  {
    id: 'inv_001',
    date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
    amount: 250.00,
    status: 'paid',
    description: 'Engineering Services',
    invoiceNumber: 'INV-2024-001',
  },
  {
    id: 'inv_002',
    date: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000),
    amount: 250.00,
    status: 'paid',
    description: 'Engineering Services',
    invoiceNumber: 'INV-2024-002',
  },
  {
    id: 'inv_003',
    date: new Date(Date.now() - 75 * 24 * 60 * 60 * 1000),
    amount: 250.00,
    status: 'paid',
    description: 'Engineering Services',
    invoiceNumber: 'INV-2024-003',
  },
  {
    id: 'inv_004',
    date: new Date(Date.now() - 105 * 24 * 60 * 60 * 1000),
    amount: 250.00,
    status: 'paid',
    description: 'Engineering Services',
    invoiceNumber: 'INV-2024-004',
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
  const baseClasses = 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium'
  switch (status) {
    case 'paid':
      return `${baseClasses} bg-green-100 text-green-800`
    case 'pending':
      return `${baseClasses} bg-yellow-100 text-yellow-800`
    case 'failed':
      return `${baseClasses} bg-red-100 text-red-800`
  }
}

export default function Billing() {
  const [servicePlan, setServicePlan] = useState(mockServicePlan)
  const [invoices] = useState<Invoice[]>(mockInvoices)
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
  const [savedCard, setSavedCard] = useState<{
    last4: string
    brand: string
    expiryMonth: number
    expiryYear: number
  } | null>({
    last4: '4242',
    brand: 'Visa',
    expiryMonth: 12,
    expiryYear: 2025,
  })

  const handleDownloadInvoice = (invoice: Invoice) => {
    // Simulate invoice download
    toast.success('Invoice downloaded successfully')
    // In a real implementation, this would download the PDF
  }

  const handleUpdatePaymentMethod = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!cardData.cardNumber || !cardData.expiryMonth || !cardData.expiryYear || !cardData.cvv || !cardData.name) {
      toast.error('Please fill in all card details')
      return
    }

    setIsUpdatingPayment(true)
    // Simulate payment method update
    await new Promise((resolve) => setTimeout(resolve, 2000))
    
    // Extract last 4 digits
    const last4 = cardData.cardNumber.slice(-4)
    setSavedCard({
      last4,
      brand: 'Visa', // In real app, detect from card number
      expiryMonth: parseInt(cardData.expiryMonth),
      expiryYear: parseInt(cardData.expiryYear),
    })
    
    setCardData({
      type: 'card',
      cardNumber: '',
      expiryMonth: '',
      expiryYear: '',
      cvv: '',
      name: '',
    })
    setIsUpdatingPayment(false)
    setShowCardForm(false)
    toast.success('Payment method updated successfully')
  }

  const handleToggleAutopay = async () => {
    setServicePlan((prev) => {
      const newAutopay = !prev.autopay
      toast.success(`Autopay ${newAutopay ? 'enabled' : 'disabled'}`)
      return { ...prev, autopay: newAutopay }
    })
  }

  return (
    <div className="space-y-6">
      {/* Service Agreement */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h2 className="text-lg font-semibold text-gray-900">Current Plan</h2>
            <div className="mt-4 space-y-3">
              <div className="flex items-center space-x-2">
                <span className="text-3xl font-bold text-gray-900">
                  {formatCurrency(servicePlan.amount)}
                </span>
                <span className="text-sm text-gray-500">per month</span>
                <span className="text-sm text-gray-400">•</span>
                <span className="text-sm text-gray-500 capitalize">{servicePlan.billingCycle}</span>
              </div>
              <div className="flex items-center space-x-2">
                <CalendarIcon className="h-5 w-5 text-gray-400" />
                <span className="text-sm text-gray-600">
                  Next invoice date: <span className="font-medium">{formatDate(servicePlan.nextBillingDate)}</span>
                </span>
              </div>
              <div className="flex items-center space-x-3 pt-2 border-t border-gray-200">
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600">Autopay</span>
                  <button
                    onClick={handleToggleAutopay}
                    className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 ${
                      servicePlan.autopay ? 'bg-primary-500' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                        servicePlan.autopay ? 'translate-x-5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>
                <div className="flex items-center space-x-1">
                  <CheckCircleIcon className="h-4 w-4 text-green-500" />
                  <span className="text-xs font-medium text-green-600 capitalize">{servicePlan.status}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Method */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Payment Method</h2>
          {!showCardForm && (
            <button
              onClick={() => setShowCardForm(true)}
              className="text-sm text-primary-600 hover:text-primary-700 font-medium"
            >
              {savedCard ? 'Update' : 'Add Card'}
            </button>
          )}
        </div>

        {showCardForm ? (
          <form onSubmit={handleUpdatePaymentMethod} className="space-y-4">
            <div>
              <label htmlFor="cardName" className="block text-sm font-medium text-gray-700 mb-1">
                Cardholder Name
              </label>
              <input
                type="text"
                id="cardName"
                value={cardData.name}
                onChange={(e) => setCardData((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="John Doe"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label htmlFor="cardNumber" className="block text-sm font-medium text-gray-700 mb-1">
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
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent font-mono"
                required
              />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="col-span-2">
                <label htmlFor="expiryMonth" className="block text-sm font-medium text-gray-700 mb-1">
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
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    required
                  />
                  <span className="text-gray-500">/</span>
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
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>
              <div>
                <label htmlFor="cvv" className="block text-sm font-medium text-gray-700 mb-1">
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
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  required
                />
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <button
                type="submit"
                disabled={isUpdatingPayment}
                className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium"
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
                className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : savedCard ? (
          <div className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg bg-gray-50">
            <CreditCardIcon className="h-8 w-8 text-gray-400" />
            <div className="flex-1">
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium text-gray-900">{savedCard.brand}</span>
                <span className="text-sm text-gray-500">ending in {savedCard.last4}</span>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Expires {savedCard.expiryMonth}/{savedCard.expiryYear}
              </p>
            </div>
          </div>
        ) : (
          <div className="p-4 border border-gray-200 rounded-lg bg-gray-50 text-center">
            <p className="text-sm text-gray-500">No payment method on file</p>
          </div>
        )}
      </div>

      {/* Billing History */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Billing History</h2>
          <p className="text-sm text-gray-500 mt-1">
            View and download your past invoices
          </p>
        </div>
        <div className="divide-y divide-gray-200">
          {invoices.length === 0 ? (
            <div className="p-6 text-center">
              <BanknotesIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-sm text-gray-500">No invoices yet</p>
            </div>
          ) : (
            invoices.map((invoice) => (
              <div
                key={invoice.id}
                className="p-6 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <div>
                        <p className="text-sm font-medium text-gray-900">{invoice.description}</p>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {invoice.invoiceNumber} • {formatDate(invoice.date)}
                        </p>
                      </div>
                      <span className={getStatusBadge(invoice.status)}>
                        {invoice.status}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <span className="text-base font-semibold text-gray-900">
                      {formatCurrency(invoice.amount)}
                    </span>
                    <button
                      onClick={() => handleDownloadInvoice(invoice)}
                      className="p-2 text-gray-400 hover:text-primary-600 rounded-lg hover:bg-primary-50 transition-colors"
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
