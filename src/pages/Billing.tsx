import { useState } from 'react'
import {
  CreditCardIcon,
  CheckCircleIcon,
  ArrowDownTrayIcon,
  CalendarIcon,
  BanknotesIcon,
} from '@heroicons/react/24/outline'
import { toast } from 'react-hot-toast'

interface Invoice {
  id: string
  date: Date
  amount: number
  status: 'paid' | 'pending' | 'failed'
  description: string
  invoiceNumber: string
}

// Mock data
const mockSubscription = {
  plan: 'Pro',
  billingCycle: 'monthly',
  amount: 99.00,
  nextBillingDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
  status: 'active',
}

const mockPaymentMethod = {
  type: 'card',
  last4: '4242',
  brand: 'Visa',
  expiryMonth: 12,
  expiryYear: 2025,
}

const mockInvoices: Invoice[] = [
  {
    id: 'inv_001',
    date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
    amount: 99.00,
    status: 'paid',
    description: 'Pro Plan - Monthly',
    invoiceNumber: 'INV-2024-001',
  },
  {
    id: 'inv_002',
    date: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000),
    amount: 99.00,
    status: 'paid',
    description: 'Pro Plan - Monthly',
    invoiceNumber: 'INV-2024-002',
  },
  {
    id: 'inv_003',
    date: new Date(Date.now() - 75 * 24 * 60 * 60 * 1000),
    amount: 99.00,
    status: 'paid',
    description: 'Pro Plan - Monthly',
    invoiceNumber: 'INV-2024-003',
  },
  {
    id: 'inv_004',
    date: new Date(Date.now() - 105 * 24 * 60 * 60 * 1000),
    amount: 99.00,
    status: 'paid',
    description: 'Pro Plan - Monthly',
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
  const [subscription] = useState(mockSubscription)
  const [paymentMethod] = useState(mockPaymentMethod)
  const [invoices] = useState<Invoice[]>(mockInvoices)
  const [isUpdatingPayment, setIsUpdatingPayment] = useState(false)

  const handleDownloadInvoice = (invoice: Invoice) => {
    // Simulate invoice download
    toast.success('Invoice downloaded successfully')
    // In a real implementation, this would download the PDF
  }

  const handleUpdatePaymentMethod = async () => {
    setIsUpdatingPayment(true)
    // Simulate payment method update
    await new Promise((resolve) => setTimeout(resolve, 2000))
    setIsUpdatingPayment(false)
    toast.success('Payment method updated successfully')
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Billing</h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage your subscription and payment information
        </p>
      </div>

      {/* Current Plan */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Current Plan</h2>
            <div className="mt-4 space-y-2">
              <div className="flex items-center space-x-2">
                <span className="text-2xl font-bold text-gray-900">{subscription.plan}</span>
                <span className="text-sm text-gray-500 capitalize">({subscription.billingCycle})</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-3xl font-bold text-gray-900">
                  {formatCurrency(subscription.amount)}
                </span>
                <span className="text-sm text-gray-500">per month</span>
              </div>
              <div className="flex items-center space-x-2 mt-4">
                <CalendarIcon className="h-5 w-5 text-gray-400" />
                <span className="text-sm text-gray-600">
                  Next billing date: <span className="font-medium">{formatDate(subscription.nextBillingDate)}</span>
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-1">
            <CheckCircleIcon className="h-5 w-5 text-green-500" />
            <span className="text-sm font-medium text-green-600 capitalize">{subscription.status}</span>
          </div>
        </div>
      </div>

      {/* Payment Method */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Payment Method</h2>
          <button
            onClick={handleUpdatePaymentMethod}
            disabled={isUpdatingPayment}
            className="text-sm text-primary-600 hover:text-primary-700 font-medium disabled:opacity-50"
          >
            {isUpdatingPayment ? 'Updating...' : 'Update'}
          </button>
        </div>
        <div className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg bg-gray-50">
          <CreditCardIcon className="h-8 w-8 text-gray-400" />
          <div className="flex-1">
            <div className="flex items-center space-x-2">
              <span className="text-sm font-medium text-gray-900">{paymentMethod.brand}</span>
              <span className="text-sm text-gray-500">ending in {paymentMethod.last4}</span>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Expires {paymentMethod.expiryMonth}/{paymentMethod.expiryYear}
            </p>
          </div>
        </div>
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
