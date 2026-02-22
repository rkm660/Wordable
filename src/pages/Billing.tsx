import { useState } from 'react'
import {
  CheckIcon,
  SparklesIcon,
  DocumentTextIcon,
  BoltIcon,
} from '@heroicons/react/24/outline'

type Plan = 'monthly' | 'credits'

export default function Billing() {
  const [selectedPlan, setSelectedPlan] = useState<Plan>('monthly')
  const [creditAmount, setCreditAmount] = useState(100)

  const plans = {
    monthly: {
      name: 'Pro Monthly',
      price: 20,
      period: '/month',
      features: [
        'Unlimited document generation',
        'All Word document features',
        'AI-powered variable filling',
        'Priority support',
        'Export to PDF & DOCX',
        'Template library access',
      ],
    },
    credits: {
      name: 'Pay As You Go',
      pricePerCredit: 0.25,
      features: [
        `${creditAmount} document credits`,
        'No monthly commitment',
        'All Word document features',
        'AI-powered variable filling',
        'Credits never expire',
      ],
    },
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Billing</h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage your subscription and payment methods
        </p>
      </div>

      {/* Current Plan */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Current Plan</p>
            <p className="mt-1 text-lg font-semibold text-gray-900">Free Trial</p>
            <p className="text-sm text-gray-500">10 document credits remaining</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-500">Trial ends in</p>
            <p className="text-lg font-semibold text-primary-600">7 days</p>
          </div>
        </div>
        <div className="mt-4 h-2 bg-gray-100 rounded-full overflow-hidden">
          <div className="h-full bg-primary-500 rounded-full" style={{ width: '30%' }} />
        </div>
      </div>

      {/* Plan Selection */}
      <div className="grid md:grid-cols-2 gap-4">
        {/* Monthly Plan */}
        <div
          onClick={() => setSelectedPlan('monthly')}
          className={`relative bg-white rounded-xl border-2 p-6 cursor-pointer transition-all ${
            selectedPlan === 'monthly'
              ? 'border-primary-500 ring-2 ring-primary-100'
              : 'border-gray-200 hover:border-gray-300'
          }`}
        >
          {selectedPlan === 'monthly' && (
            <div className="absolute -top-3 left-4 px-2 py-0.5 bg-primary-500 text-white text-xs font-medium rounded-full">
              Recommended
            </div>
          )}
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
              <SparklesIcon className="h-5 w-5 text-primary-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">{plans.monthly.name}</h3>
              <p className="text-xs text-gray-500">Best for regular users</p>
            </div>
          </div>
          <div className="mb-4">
            <span className="text-3xl font-bold text-gray-900">${plans.monthly.price}</span>
            <span className="text-gray-500">{plans.monthly.period}</span>
          </div>
          <ul className="space-y-2">
            {plans.monthly.features.map((feature) => (
              <li key={feature} className="flex items-center gap-2 text-sm text-gray-600">
                <CheckIcon className="h-4 w-4 text-green-500 flex-shrink-0" />
                {feature}
              </li>
            ))}
          </ul>
        </div>

        {/* Pay As You Go */}
        <div
          onClick={() => setSelectedPlan('credits')}
          className={`relative bg-white rounded-xl border-2 p-6 cursor-pointer transition-all ${
            selectedPlan === 'credits'
              ? 'border-primary-500 ring-2 ring-primary-100'
              : 'border-gray-200 hover:border-gray-300'
          }`}
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <BoltIcon className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">{plans.credits.name}</h3>
              <p className="text-xs text-gray-500">Best for occasional users</p>
            </div>
          </div>
          <div className="mb-4">
            <span className="text-3xl font-bold text-gray-900">
              ${(creditAmount * plans.credits.pricePerCredit).toFixed(0)}
            </span>
            <span className="text-gray-500"> for {creditAmount} credits</span>
          </div>

          {selectedPlan === 'credits' && (
            <div className="mb-4">
              <label className="block text-xs font-medium text-gray-700 mb-2">
                Select credit amount
              </label>
              <div className="flex gap-2">
                {[50, 100, 250, 500].map((amount) => (
                  <button
                    key={amount}
                    onClick={(e) => {
                      e.stopPropagation()
                      setCreditAmount(amount)
                    }}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                      creditAmount === amount
                        ? 'bg-primary-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {amount}
                  </button>
                ))}
              </div>
            </div>
          )}

          <ul className="space-y-2">
            {plans.credits.features.map((feature) => (
              <li key={feature} className="flex items-center gap-2 text-sm text-gray-600">
                <CheckIcon className="h-4 w-4 text-green-500 flex-shrink-0" />
                {feature}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Checkout Button */}
      <button
        onClick={() => console.log('Checkout:', selectedPlan, selectedPlan === 'credits' ? creditAmount : null)}
        className="w-full py-3 px-4 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 transition-colors"
      >
        {selectedPlan === 'monthly'
          ? `Subscribe for $${plans.monthly.price}/month`
          : `Buy ${creditAmount} credits for $${(creditAmount * plans.credits.pricePerCredit).toFixed(0)}`}
      </button>

      {/* Usage Stats */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
          <h2 className="text-sm font-semibold text-gray-900">Usage This Month</h2>
        </div>
        <div className="p-4 grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="w-12 h-12 mx-auto bg-blue-100 rounded-xl flex items-center justify-center">
              <DocumentTextIcon className="h-6 w-6 text-blue-600" />
            </div>
            <p className="mt-2 text-2xl font-bold text-gray-900">23</p>
            <p className="text-xs text-gray-500">Documents Generated</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 mx-auto bg-green-100 rounded-xl flex items-center justify-center">
              <SparklesIcon className="h-6 w-6 text-green-600" />
            </div>
            <p className="mt-2 text-2xl font-bold text-gray-900">156</p>
            <p className="text-xs text-gray-500">Variables Filled</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 mx-auto bg-purple-100 rounded-xl flex items-center justify-center">
              <BoltIcon className="h-6 w-6 text-purple-600" />
            </div>
            <p className="mt-2 text-2xl font-bold text-gray-900">87</p>
            <p className="text-xs text-gray-500">Credits Remaining</p>
          </div>
        </div>
      </div>

      {/* Payment Method */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-sm font-semibold text-gray-900 mb-4">Payment Method</h2>
        <button
          onClick={() => console.log('Add payment method')}
          className="w-full py-3 px-4 border-2 border-dashed border-gray-300 rounded-xl text-sm font-medium text-gray-600 hover:border-gray-400 hover:text-gray-700 transition-colors"
        >
          + Add Payment Method
        </button>
      </div>
    </div>
  )
}
