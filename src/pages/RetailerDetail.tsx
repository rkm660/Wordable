import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeftIcon, MagnifyingGlassIcon } from '@heroicons/react/20/solid'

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



type Product = {
  id: string
  name: string
  sku: string
  category: string
  vintage: string
  type: string
  totalCasesInStock: number
  totalStores: number
  authorizedStores: number
  discontinuedStores: number
  unauthorizedStores: number
  coverage: number
  stores: {
    storeId: string
    storeName: string
    storeLocation: string
    casesInStock: number
    authorizationStatus: 'Authorized' | 'Unauthorized' | 'Discontinued'
    lastRestockDate: string
    reorderPoint: number
    status: 'In Stock' | 'Low Stock' | 'Out of Stock'
  }[]
}

// Sample customer data - in a real app, this would come from an API
const getCustomerData = (customerId: string): Customer => ({
  id: customerId,
  name: 'Premium Wine Retailers',
  email: 'contact@premiumwine.com',
  retailerType: 'Chain Store',
  status: 'Active',
  totalRevenue: 250000,
  lastOrderDate: '2024-03-15',
  joinDate: '2023-01-15',
  ordersCount: 45,
  storeCount: 12
})

// Sample products data for the customer
const getCustomerProducts = (): Product[] => [
  {
    id: '1',
    name: 'Premium Red Wine',
    sku: '847392',
    category: 'Wine',
    vintage: '2021',
    type: '750ml',
    totalCasesInStock: 120,
    totalStores: 6,
    authorizedStores: 4,
    discontinuedStores: 1,
    unauthorizedStores: 1,
    coverage: 85,
    stores: [
      { storeId: 'store_1', storeName: 'Downtown Location', storeLocation: '123 Main St, Downtown', casesInStock: 45, authorizationStatus: 'Authorized', lastRestockDate: '2024-03-15', reorderPoint: 20, status: 'In Stock' },
      { storeId: 'store_2', storeName: 'Mall Location', storeLocation: '456 Mall Blvd, Shopping Center', casesInStock: 25, authorizationStatus: 'Authorized', lastRestockDate: '2024-03-12', reorderPoint: 20, status: 'In Stock' },
      { storeId: 'store_3', storeName: 'Suburban Location', storeLocation: '789 Suburb Ave, Suburban Plaza', casesInStock: 30, authorizationStatus: 'Authorized', lastRestockDate: '2024-03-18', reorderPoint: 15, status: 'In Stock' },
      { storeId: 'store_4', storeName: 'Airport Location', storeLocation: '321 Airport Blvd, Terminal 2', casesInStock: 20, authorizationStatus: 'Authorized', lastRestockDate: '2024-03-20', reorderPoint: 10, status: 'In Stock' },
      { storeId: 'store_5', storeName: 'University Location', storeLocation: '555 Campus Dr, University District', casesInStock: 0, authorizationStatus: 'Discontinued', lastRestockDate: '2024-02-10', reorderPoint: 5, status: 'Out of Stock' },
      { storeId: 'store_6', storeName: 'Business District', storeLocation: '999 Corporate Blvd, Financial Center', casesInStock: 0, authorizationStatus: 'Unauthorized', lastRestockDate: '2024-01-15', reorderPoint: 8, status: 'Out of Stock' }
    ]
  },
  {
    id: '2',
    name: 'Premium Red Wine',
    sku: '562847',
    category: 'Wine',
    vintage: '2019',
    type: '375ml',
    totalCasesInStock: 15,
    totalStores: 5,
    authorizedStores: 1,
    discontinuedStores: 3,
    unauthorizedStores: 1,
    coverage: 15,
    stores: [
      { storeId: 'store_1', storeName: 'Downtown Location', storeLocation: '123 Main St, Downtown', casesInStock: 15, authorizationStatus: 'Authorized', lastRestockDate: '2024-03-15', reorderPoint: 10, status: 'In Stock' },
      { storeId: 'store_3', storeName: 'Suburban Location', storeLocation: '789 Suburb Ave, Suburban Plaza', casesInStock: 0, authorizationStatus: 'Discontinued', lastRestockDate: '2024-02-10', reorderPoint: 10, status: 'Out of Stock' },
      { storeId: 'store_4', storeName: 'Airport Location', storeLocation: '321 Airport Blvd, Terminal 2', casesInStock: 0, authorizationStatus: 'Discontinued', lastRestockDate: '2024-01-20', reorderPoint: 8, status: 'Out of Stock' },
      { storeId: 'store_5', storeName: 'University Location', storeLocation: '555 Campus Dr, University District', casesInStock: 0, authorizationStatus: 'Discontinued', lastRestockDate: '2024-01-15', reorderPoint: 5, status: 'Out of Stock' },
      { storeId: 'store_6', storeName: 'Business District', storeLocation: '999 Corporate Blvd, Financial Center', casesInStock: 0, authorizationStatus: 'Unauthorized', lastRestockDate: '2024-02-05', reorderPoint: 6, status: 'Out of Stock' }
    ]
  },
  {
    id: '3',
    name: 'Craft Beer Selection',
    sku: '193847',
    category: 'Beer',
    vintage: '2024',
    type: '375ml',
    totalCasesInStock: 25,
    totalStores: 4,
    authorizedStores: 2,
    discontinuedStores: 0,
    unauthorizedStores: 2,
    coverage: 60,
    stores: [
      { storeId: 'store_1', storeName: 'Downtown Location', storeLocation: '123 Main St, Downtown', casesInStock: 8, authorizationStatus: 'Authorized', lastRestockDate: '2024-03-10', reorderPoint: 15, status: 'Low Stock' },
      { storeId: 'store_2', storeName: 'Mall Location', storeLocation: '456 Mall Blvd, Shopping Center', casesInStock: 17, authorizationStatus: 'Authorized', lastRestockDate: '2024-03-12', reorderPoint: 12, status: 'In Stock' },
      { storeId: 'store_3', storeName: 'Suburban Location', storeLocation: '789 Suburb Ave, Suburban Plaza', casesInStock: 0, authorizationStatus: 'Unauthorized', lastRestockDate: '2024-02-28', reorderPoint: 8, status: 'Out of Stock' },
      { storeId: 'store_4', storeName: 'Airport Location', storeLocation: '321 Airport Blvd, Terminal 2', casesInStock: 0, authorizationStatus: 'Unauthorized', lastRestockDate: '2024-02-25', reorderPoint: 6, status: 'Out of Stock' }
    ]
  },
  {
    id: '4',
    name: 'Artisan Cheese',
    sku: '748293',
    category: 'Dairy',
    vintage: '2024',
    type: '500g',
    totalCasesInStock: 18,
    totalStores: 5,
    authorizedStores: 2,
    discontinuedStores: 1,
    unauthorizedStores: 2,
    coverage: 25,
    stores: [
      { storeId: 'store_1', storeName: 'Downtown Location', storeLocation: '123 Main St, Downtown', casesInStock: 12, authorizationStatus: 'Authorized', lastRestockDate: '2024-03-18', reorderPoint: 20, status: 'In Stock' },
      { storeId: 'store_2', storeName: 'Mall Location', storeLocation: '456 Mall Blvd, Shopping Center', casesInStock: 0, authorizationStatus: 'Unauthorized', lastRestockDate: '2024-03-08', reorderPoint: 50, status: 'Out of Stock' },
      { storeId: 'store_3', storeName: 'Suburban Location', storeLocation: '789 Suburb Ave, Suburban Plaza', casesInStock: 6, authorizationStatus: 'Authorized', lastRestockDate: '2024-03-16', reorderPoint: 15, status: 'Low Stock' },
      { storeId: 'store_4', storeName: 'Airport Location', storeLocation: '321 Airport Blvd, Terminal 2', casesInStock: 0, authorizationStatus: 'Discontinued', lastRestockDate: '2024-02-20', reorderPoint: 10, status: 'Out of Stock' },
      { storeId: 'store_5', storeName: 'University Location', storeLocation: '555 Campus Dr, University District', casesInStock: 0, authorizationStatus: 'Unauthorized', lastRestockDate: '2024-02-15', reorderPoint: 8, status: 'Out of Stock' }
    ]
  },
  {
    id: '5',
    name: 'Organic Coffee Beans',
    sku: '456789',
    category: 'Coffee',
    vintage: '2024',
    type: '1kg',
    totalCasesInStock: 35,
    totalStores: 4,
    authorizedStores: 3,
    discontinuedStores: 0,
    unauthorizedStores: 1,
    coverage: 45,
    stores: [
      { storeId: 'store_1', storeName: 'Downtown Location', storeLocation: '123 Main St, Downtown', casesInStock: 20, authorizationStatus: 'Authorized', lastRestockDate: '2024-03-20', reorderPoint: 15, status: 'In Stock' },
      { storeId: 'store_2', storeName: 'Mall Location', storeLocation: '456 Mall Blvd, Shopping Center', casesInStock: 15, authorizationStatus: 'Authorized', lastRestockDate: '2024-02-28', reorderPoint: 20, status: 'Low Stock' },
      { storeId: 'store_3', storeName: 'Suburban Location', storeLocation: '789 Suburb Ave, Suburban Plaza', casesInStock: 0, authorizationStatus: 'Authorized', lastRestockDate: '2024-03-15', reorderPoint: 12, status: 'Out of Stock' },
      { storeId: 'store_4', storeName: 'Airport Location', storeLocation: '321 Airport Blvd, Terminal 2', casesInStock: 0, authorizationStatus: 'Unauthorized', lastRestockDate: '2024-02-10', reorderPoint: 8, status: 'Out of Stock' }
    ]
  },
  {
    id: '6',
    name: 'Gourmet Chocolate',
    sku: '928374',
    category: 'Confectionery',
    vintage: '2024',
    type: '100g',
    totalCasesInStock: 28,
    totalStores: 5,
    authorizedStores: 4,
    discontinuedStores: 0,
    unauthorizedStores: 1,
    coverage: 70,
    stores: [
      { storeId: 'store_1', storeName: 'Downtown Location', storeLocation: '123 Main St, Downtown', casesInStock: 8, authorizationStatus: 'Authorized', lastRestockDate: '2024-03-22', reorderPoint: 10, status: 'In Stock' },
      { storeId: 'store_2', storeName: 'Mall Location', storeLocation: '456 Mall Blvd, Shopping Center', casesInStock: 10, authorizationStatus: 'Authorized', lastRestockDate: '2024-03-20', reorderPoint: 15, status: 'In Stock' },
      { storeId: 'store_3', storeName: 'Suburban Location', storeLocation: '789 Suburb Ave, Suburban Plaza', casesInStock: 12, authorizationStatus: 'Authorized', lastRestockDate: '2024-03-12', reorderPoint: 30, status: 'Low Stock' },
      { storeId: 'store_4', storeName: 'Airport Location', storeLocation: '321 Airport Blvd, Terminal 2', casesInStock: 0, authorizationStatus: 'Authorized', lastRestockDate: '2024-03-18', reorderPoint: 8, status: 'Out of Stock' },
      { storeId: 'store_5', storeName: 'University Location', storeLocation: '555 Campus Dr, University District', casesInStock: 0, authorizationStatus: 'Unauthorized', lastRestockDate: '2024-02-28', reorderPoint: 5, status: 'Out of Stock' }
    ]
  }
]


export default function CustomerDetail() {
  const { customerId } = useParams<{ customerId: string }>()
  const navigate = useNavigate()
  
  // In a real app, this would be fetched based on the ID
  const customer = getCustomerData(customerId || '1')
  const [searchTerm, setSearchTerm] = useState('')
  const [authorizationFilter, setAuthorizationFilter] = useState<'all' | 'Authorized' | 'Unauthorized' | 'Discontinued'>('all')
  const [vintageFilter, setVintageFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')

  const products = getCustomerProducts()

  const filteredProducts = products.filter(product => {
    const matchesSearch = 
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.sku.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesVintage = vintageFilter === 'all' || product.vintage === vintageFilter
    const matchesType = typeFilter === 'all' || product.type === typeFilter
    
    let matchesAuthorization = true
    if (authorizationFilter !== 'all') {
      if (authorizationFilter === 'Authorized') {
        matchesAuthorization = product.authorizedStores > 0
      } else if (authorizationFilter === 'Unauthorized') {
        matchesAuthorization = product.unauthorizedStores > 0
      } else if (authorizationFilter === 'Discontinued') {
        matchesAuthorization = product.discontinuedStores > 0
      }
    }

    return matchesSearch && matchesVintage && matchesType && matchesAuthorization
  })

  const handleProductClick = (product: Product) => {
    navigate(`/customers/${customerId}/products/${product.id}`)
  }



  const vintages = ['all', ...Array.from(new Set(products.map(p => p.vintage)))]
  const types = ['all', ...Array.from(new Set(products.map(p => p.type)))]

  // Helper function to get authorized in stock count
  const getAuthorizedInStockCount = (product: Product) => {
    return product.stores.filter(store => 
      store.authorizationStatus === 'Authorized' && 
      (store.status === 'In Stock' || store.status === 'Low Stock')
    ).length
  }

  // Helper function to get authorized out of stock count
  const getAuthorizedOutOfStockCount = (product: Product) => {
    return product.stores.filter(store => 
      store.authorizationStatus === 'Authorized' && 
      store.status === 'Out of Stock'
    ).length
  }

  // Helper function to get discontinued count
  const getDiscontinuedCount = (product: Product) => {
    return product.stores.filter(store => 
      store.authorizationStatus === 'Discontinued'
    ).length
  }

  // Helper function to get unauthorized count
  const getUnauthorizedCount = (product: Product) => {
    return product.stores.filter(store => 
      store.authorizationStatus === 'Unauthorized'
    ).length
  }

  // Helper function to get completion progress bar
  const getCompletionProgressBar = (product: Product) => {
    const authorizedInStock = getAuthorizedInStockCount(product)
    const authorizedOutOfStock = getAuthorizedOutOfStockCount(product)
    const totalAuthorized = authorizedInStock + authorizedOutOfStock
    
    if (totalAuthorized === 0) {
      return (
        <div className="flex items-center">
          <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
            <div className="h-2 rounded-full bg-gray-300" style={{ width: '0%' }} />
          </div>
          <span className="font-medium text-gray-500">0/0</span>
        </div>
      )
    }
    
    const percentage = Math.round((authorizedInStock / totalAuthorized) * 100)
    
    return (
      <div className="flex items-center">
        <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
          <div
            className={`h-2 rounded-full ${
              percentage >= 70 ? 'bg-green-500' :
              percentage >= 40 ? 'bg-yellow-500' : 'bg-red-500'
            }`}
            style={{ width: `${percentage}%` }}
          />
        </div>
        <span className={`font-medium ${
          percentage >= 70 ? 'text-green-700' :
          percentage >= 40 ? 'text-yellow-700' : 'text-red-700'
        }`}>
          {percentage}%
        </span>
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
            className="mr-4 p-2 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <ArrowLeftIcon className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-lg sm:text-xl font-semibold leading-6 text-gray-900">
              {customer.name}
            </h1>
            <p className="mt-2 text-xs text-gray-700 hidden sm:block">
              View product inventory and authorization status for {customer.name}
            </p>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
        <div className="relative flex-1">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <MagnifyingGlassIcon className="h-4 w-4 text-gray-400" aria-hidden="true" />
          </div>
          <input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="block w-full rounded-md border border-gray-300 pl-9 pr-3 py-1.5 text-xs text-gray-900 shadow-sm focus:border-primary-500 focus:ring-primary-500"
          />
        </div>
        <div className="flex gap-2 sm:gap-4 flex-wrap">
          <select
            value={authorizationFilter}
            onChange={(e) => setAuthorizationFilter(e.target.value as 'all' | 'Authorized' | 'Unauthorized' | 'Discontinued')}
            className="flex-1 sm:flex-none block rounded-md border border-gray-300 px-3 py-1.5 text-xs text-gray-900 focus:border-primary-500 focus:ring-primary-500"
          >
            <option value="all">All Authorization</option>
            <option value="Authorized">Authorized</option>
            <option value="Unauthorized">Unauthorized</option>
            <option value="Discontinued">Discontinued</option>
          </select>
          <select
            value={vintageFilter}
            onChange={(e) => setVintageFilter(e.target.value)}
            className="flex-1 sm:flex-none block rounded-md border border-gray-300 px-3 py-1.5 text-xs text-gray-900 focus:border-primary-500 focus:ring-primary-500"
          >
            {vintages.map(vintage => (
              <option key={vintage} value={vintage}>
                {vintage === 'all' ? 'All Vintages' : vintage}
              </option>
            ))}
          </select>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="flex-1 sm:flex-none block rounded-md border border-gray-300 px-3 py-1.5 text-xs text-gray-900 focus:border-primary-500 focus:ring-primary-500"
          >
            {types.map(type => (
              <option key={type} value={type}>
                {type === 'all' ? 'All Types' : type}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Products Table */}
      <div className="mt-8 flow-root">
        <div className="overflow-x-auto">
          <div className="inline-block min-w-full align-middle">
            <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 sm:rounded-lg">
              <table className="min-w-full divide-y divide-gray-300">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-xs font-semibold text-gray-900 sm:pl-6">
                      Product
                    </th>
                    <th scope="col" className="px-3 py-3.5 text-left text-xs font-semibold text-gray-900">
                      Vintage
                    </th>
                    <th scope="col" className="px-3 py-3.5 text-left text-xs font-semibold text-gray-900">
                      Type
                    </th>
                    <th scope="col" className="px-3 py-3.5 text-left text-xs font-semibold text-gray-900">
                      Total Cases
                    </th>
                    <th scope="col" className="px-3 py-3.5 text-left text-xs font-semibold text-gray-900">
                      Store Coverage
                    </th>
                    <th scope="col" className="px-3 py-3.5 text-left text-xs font-semibold text-gray-900">
                      Stock Completion
                    </th>
                    <th scope="col" className="px-3 py-3.5 text-left text-xs font-semibold text-gray-900">
                      Authorized
                    </th>
                    <th scope="col" className="px-3 py-3.5 text-left text-xs font-semibold text-gray-900">
                      Unauthorized
                    </th>
                    <th scope="col" className="px-3 py-3.5 text-left text-xs font-semibold text-gray-900">
                      Discontinued
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {filteredProducts.map((product) => (
                    <tr 
                      key={product.id}
                      onClick={() => handleProductClick(product)}
                      className="cursor-pointer hover:bg-gray-50 transition-colors"
                    >
                      <td className="whitespace-nowrap py-4 pl-4 pr-3 text-xs sm:pl-6">
                        <div className="font-medium text-gray-900">{product.name}</div>
                        <div className="text-gray-500">SKU: {product.sku}</div>
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-xs text-gray-900">
                        {product.vintage}
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-xs text-gray-900">
                        {product.type}
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-xs text-gray-900">
                        {getAuthorizedInStockCount(product) + getAuthorizedOutOfStockCount(product) + getDiscontinuedCount(product) + getUnauthorizedCount(product)} cases
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-xs">
                        <div className="flex items-center">
                          <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                            <div
                              className={`h-2 rounded-full ${
                                product.coverage >= 70 ? 'bg-green-500' :
                                product.coverage >= 40 ? 'bg-yellow-500' : 'bg-red-500'
                              }`}
                              style={{ width: `${product.coverage}%` }}
                            />
                          </div>
                          <span className={`font-medium ${
                            product.coverage >= 70 ? 'text-green-700' :
                            product.coverage >= 40 ? 'text-yellow-700' : 'text-red-700'
                          }`}>
                            {product.coverage}%
                            </span>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-xs">
                        {getCompletionProgressBar(product)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-xs text-gray-900">
                        {getAuthorizedInStockCount(product) + getAuthorizedOutOfStockCount(product)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-xs text-gray-900">
                        {getUnauthorizedCount(product)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-xs text-gray-900">
                        {getDiscontinuedCount(product)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
} 