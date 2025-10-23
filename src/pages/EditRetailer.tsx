import { useState, useEffect } from 'react'
import { ArrowLeftIcon } from '@heroicons/react/20/solid'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'react-hot-toast'

type Customer = {
  id: string
  name: string
  email: string
  retailerType: 'Big Box' | 'Small Retailer' | 'Chain Store' | 'Independent'
  status: 'Active' | 'Inactive'
  totalRevenue: number
  lastOrderDate: string
  joinDate: string
  ordersCount: number
  storeCount: number
}

export default function EditCustomer() {
  const navigate = useNavigate()
  const { customerId } = useParams<{ customerId: string }>()
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    retailerType: 'Independent' as 'Big Box' | 'Small Retailer' | 'Chain Store' | 'Independent',
    status: 'Active' as 'Active' | 'Inactive'
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Load customer data from localStorage
    const savedCustomers = localStorage.getItem('savedCustomers')
    if (savedCustomers) {
      const customers: Customer[] = JSON.parse(savedCustomers)
      const customer = customers.find(c => c.id === customerId)
      if (customer) {
        setFormData({
          name: customer.name,
          email: customer.email,
          retailerType: customer.retailerType,
          status: customer.status
        })
      }
    }
    setLoading(false)
  }, [customerId])

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    // Basic validation
    if (!formData.name.trim() || !formData.email.trim()) {
      toast.error('Please fill in all required fields')
      return
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(formData.email)) {
      toast.error('Please enter a valid email address')
      return
    }

    // Update customer in localStorage
    const savedCustomers = localStorage.getItem('savedCustomers')
    if (savedCustomers) {
      const customers: Customer[] = JSON.parse(savedCustomers)
      const updatedCustomers = customers.map(customer => 
        customer.id === customerId 
          ? { 
              ...customer, 
              name: formData.name.trim(),
              email: formData.email.trim(),
              retailerType: formData.retailerType,
              status: formData.status
            }
          : customer
      )
      localStorage.setItem('savedCustomers', JSON.stringify(updatedCustomers))
    }

    toast.success('Customer updated successfully!', {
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

    navigate('/customers')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-sm text-gray-500">Loading...</div>
      </div>
    )
  }

  return (
    <div>
      {/* Header with Back Button */}
      <div className="mb-8">
        <div className="flex items-center">
          <button
            onClick={() => navigate('/customers')}
            className="mr-4 p-1 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100"
          >
            <ArrowLeftIcon className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-lg sm:text-xl font-semibold leading-6 text-gray-900">
              Edit Customer
            </h1>
            <p className="mt-2 text-xs text-gray-700">
              Update customer information.
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* General Information */}
        <div className="bg-white shadow rounded-lg p-6 mb-6">
          <h3 className="text-base font-semibold text-gray-900 mb-4">General</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className="block text-xs font-medium text-gray-700 mb-1">
                Customer Name *
              </label>
              <input
                type="text"
                id="name"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                className="block w-full rounded-md border border-gray-300 px-3 py-1.5 text-xs text-gray-900 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                placeholder="Enter customer name"
                required
              />
            </div>
            <div>
              <label htmlFor="email" className="block text-xs font-medium text-gray-700 mb-1">
                Email Address *
              </label>
              <input
                type="email"
                id="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                className="block w-full rounded-md border border-gray-300 px-3 py-1.5 text-xs text-gray-900 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                placeholder="Enter email address"
                required
              />
            </div>
            <div>
              <label htmlFor="retailerType" className="block text-xs font-medium text-gray-700 mb-1">
                Retailer Type
              </label>
              <select
                id="retailerType"
                value={formData.retailerType}
                onChange={(e) => handleInputChange('retailerType', e.target.value)}
                className="block w-full rounded-md border border-gray-300 px-3 py-1.5 text-xs text-gray-900 shadow-sm focus:border-primary-500 focus:ring-primary-500"
              >
                <option value="Independent">Independent</option>
                <option value="Small Retailer">Small Retailer</option>
                <option value="Chain Store">Chain Store</option>
                <option value="Big Box">Big Box</option>
              </select>
            </div>
            <div>
              <label htmlFor="status" className="block text-xs font-medium text-gray-700 mb-1">
                Status
              </label>
              <select
                id="status"
                value={formData.status}
                onChange={(e) => handleInputChange('status', e.target.value)}
                className="block w-full rounded-md border border-gray-300 px-3 py-1.5 text-xs text-gray-900 shadow-sm focus:border-primary-500 focus:ring-primary-500"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>
        </div>

        {/* Form Actions */}
        <div className="flex justify-end space-x-3">
          <button
            type="button"
            onClick={() => navigate('/customers')}
            className="px-4 py-2 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 text-xs font-medium text-white bg-primary-600 border border-transparent rounded-md shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
          >
            Update Customer
          </button>
        </div>
      </form>
    </div>
  )
}
