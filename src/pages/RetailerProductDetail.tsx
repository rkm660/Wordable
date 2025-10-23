import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeftIcon, MagnifyingGlassIcon, MapIcon, ListBulletIcon } from '@heroicons/react/20/solid'
import GoogleMap from '../components/GoogleMap'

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

// Sample product data - in a real app, this would come from an API
const getProductData = (productId: string): Product => ({
  id: productId,
  name: 'Premium Red Wine',
  sku: 'WINE-001',
  category: 'Wine',
  vintage: '2020',
  type: 'Red',
  totalCasesInStock: 150,
  totalStores: 25,
  authorizedStores: 18,
  discontinuedStores: 2,
  unauthorizedStores: 5,
  stores: [
    {
      storeId: '1',
      storeName: 'Downtown Location',
      storeLocation: '123 Main St, Downtown',
      casesInStock: 25,
      authorizationStatus: 'Authorized',
      lastRestockDate: '2024-03-10',
      reorderPoint: 10,
      status: 'In Stock'
    },
    {
      storeId: '2',
      storeName: 'Mall Branch',
      storeLocation: '456 Mall Ave, Shopping Center',
      casesInStock: 5,
      authorizationStatus: 'Authorized',
      lastRestockDate: '2024-03-08',
      reorderPoint: 15,
      status: 'Low Stock'
    },
    {
      storeId: '3',
      storeName: 'Suburban Store',
      storeLocation: '789 Suburb St, Suburbia',
      casesInStock: 0,
      authorizationStatus: 'Authorized',
      lastRestockDate: '2024-02-28',
      reorderPoint: 20,
      status: 'Out of Stock'
    },
    {
      storeId: '4',
      storeName: 'Airport Location',
      storeLocation: '321 Airport Blvd, Terminal 2',
      casesInStock: 15,
      authorizationStatus: 'Unauthorized',
      lastRestockDate: '2024-03-05',
      reorderPoint: 8,
      status: 'In Stock'
    },
    {
      storeId: '5',
      storeName: 'University Store',
      storeLocation: '654 Campus Dr, University',
      casesInStock: 0,
      authorizationStatus: 'Discontinued',
      lastRestockDate: '2024-01-15',
      reorderPoint: 12,
      status: 'Out of Stock'
    }
  ]
})

function classNames(...classes: string[]) {
  return classes.filter(Boolean).join(' ')
}

export default function CustomerProductDetail() {
  const { customerId, productId } = useParams<{ customerId: string; productId: string }>()
  const navigate = useNavigate()
  
  // In a real app, this would be fetched based on the IDs
  const customer = getCustomerData(customerId || '1')
  const product = getProductData(productId || '1')
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'In Stock' | 'Low Stock' | 'Out of Stock'>('all')
  const [authorizationFilter, setAuthorizationFilter] = useState<'all' | 'Authorized' | 'Unauthorized' | 'Discontinued'>('all')
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list')

  const filteredStores = product.stores.filter(store => {
    const matchesSearch = 
      store.storeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      store.storeLocation.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = statusFilter === 'all' || store.status === statusFilter
    const matchesAuthorization = authorizationFilter === 'all' || store.authorizationStatus === authorizationFilter

    return matchesSearch && matchesStatus && matchesAuthorization
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active':
      case 'In Stock':
      case 'Authorized':
        return 'bg-green-50 text-green-700 ring-green-600/20'
      case 'Inactive':
      case 'Out of Stock':
      case 'Unauthorized':
        return 'bg-red-50 text-red-700 ring-red-600/20'
      case 'Low Stock':
        return 'bg-yellow-50 text-yellow-700 ring-yellow-600/20'
      case 'Discontinued':
        return 'bg-gray-50 text-gray-600 ring-gray-500/20'
      default:
        return 'bg-gray-50 text-gray-700 ring-gray-600/20'
    }
  }

  // Generate sample time series data for the last 12 months based on customer metrics
  const generateTimeSeriesData = () => {
    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
    ]
    
    // Generate realistic customer data trends
    const data = months.map((month, index) => {
      // Authorized in stock trend (growing over time)
      const authInStockBase = 25 + (index * 2)
      const authInStockVariation = Math.sin(index * 0.4) * 5 + (Math.random() * 4 - 2)
      const authorizedInStock = Math.max(15, Math.min(45, Math.round(authInStockBase + authInStockVariation)))
      
      // Authorized out of stock trend (more volatile)
      const authOutStockBase = 20 + Math.sin(index * 0.6) * 8
      const authOutStockVariation = Math.random() * 6 - 3
      const authorizedOutOfStock = Math.max(8, Math.min(35, Math.round(authOutStockBase + authOutStockVariation)))
      
      // Unauthorized stores trend (decreasing over time)
      const unauthorizedBase = 30 - (index * 1.5)
      const unauthorizedVariation = Math.sin(index * 0.3) * 5 + (Math.random() * 4 - 2)
      const unauthorizedStores = Math.max(10, Math.min(40, Math.round(unauthorizedBase + unauthorizedVariation)))
      
      // Discontinued stores trend (small, stable)
      const discontinuedBase = 8
      const discontinuedVariation = Math.sin(index * 0.2) * 2 + (Math.random() * 2 - 1)
      const discontinuedStores = Math.max(3, Math.min(15, Math.round(discontinuedBase + discontinuedVariation)))
      
      return {
        month,
        authorizedInStock: authorizedInStock,
        authorizedOutOfStock: authorizedOutOfStock,
        unauthorizedStores: unauthorizedStores,
        discontinuedStores: discontinuedStores
      }
    })
    
    return data
  }

  const timeSeriesData = generateTimeSeriesData()


  return (
    <div>
      {/* Header with Back Button */}
      <div className="mb-8">
        <div className="flex items-center">
          <button
            onClick={() => navigate(`/customers/${customerId}`)}
            className="mr-4 p-2 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <ArrowLeftIcon className="h-5 w-5" />
          </button>
            <div>
            <h1 className="text-lg sm:text-xl font-semibold leading-6 text-gray-900">
              {product.name}
            </h1>
            <p className="mt-2 text-xs text-gray-700 hidden sm:block">
              Product performance across {customer.name} stores
            </p>
          </div>
        </div>
      </div>

      {/* Product Summary Cards */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-blue-500 rounded-md flex items-center justify-center">
                  <span className="text-white text-sm font-medium">📦</span>
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Total Cases</dt>
                  <dd className="text-lg font-medium text-gray-900">{product.totalCasesInStock}</dd>
                </dl>
                </div>
              </div>
            </div>
          </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-green-500 rounded-md flex items-center justify-center">
                  <span className="text-white text-sm font-medium">🏪</span>
                </div>
                  </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Store Coverage</dt>
                  <dd className="text-lg font-medium text-gray-900">{product.totalStores} stores</dd>
                </dl>
                  </div>
                </div>
                  </div>
                </div>
                
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-yellow-500 rounded-md flex items-center justify-center">
                  <span className="text-white text-sm font-medium">✅</span>
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Authorized</dt>
                  <dd className="text-lg font-medium text-gray-900">{product.authorizedStores} stores</dd>
                </dl>
              </div>
            </div>
                  </div>
                </div>
                
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-purple-500 rounded-md flex items-center justify-center">
                  <span className="text-white text-sm font-medium">🔄</span>
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Vintage/Type</dt>
                  <dd className="text-lg font-medium text-gray-900">{product.vintage} {product.type}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Performance Chart */}
      <div className="mb-8 bg-white overflow-hidden shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <div className="h-64">
            <svg width="100%" height="100%" viewBox="0 0 800 200" className="overflow-visible">
              {/* Grid lines */}
              <defs>
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#f3f4f6" strokeWidth="1"/>
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
              
              {/* Y-axis labels */}
              {[0, 10, 20, 30, 40, 50].map((value) => (
                <g key={value}>
                  <line x1="60" y1={160 - (value * 3.2)} x2="740" y2={160 - (value * 3.2)} stroke="#e5e7eb" strokeWidth="1" />
                  <text x="50" y={165 - (value * 3.2)} textAnchor="end" className="text-xs fill-gray-500">
                    {value}
                  </text>
                </g>
              ))}
              
              {/* X-axis labels */}
              {timeSeriesData.map((data, index) => (
                <text 
                  key={data.month}
                  x={80 + (index * 60)} 
                  y="190" 
                  textAnchor="middle" 
                  className="text-xs fill-gray-500"
                >
                  {data.month}
                </text>
              ))}
              
              {/* Authorized In Stock line */}
              <polyline
                fill="none"
                stroke="#10b981"
                strokeWidth="2"
                points={timeSeriesData.map((data, index) => 
                  `${80 + (index * 60)},${160 - (data.authorizedInStock * 3.2)}`
                ).join(' ')}
              />
              
              {/* Authorized Out of Stock line */}
              <polyline
                fill="none"
                stroke="#f59e0b"
                strokeWidth="2"
                points={timeSeriesData.map((data, index) => 
                  `${80 + (index * 60)},${160 - (data.authorizedOutOfStock * 3.2)}`
                ).join(' ')}
              />
              
              {/* Unauthorized line */}
              <polyline
                fill="none"
                stroke="#ef4444"
                strokeWidth="2"
                points={timeSeriesData.map((data, index) => 
                  `${80 + (index * 60)},${160 - (data.unauthorizedStores * 3.2)}`
                ).join(' ')}
              />
              
              {/* Discontinued line */}
              <polyline
                fill="none"
                stroke="#6b7280"
                strokeWidth="2"
                points={timeSeriesData.map((data, index) => 
                  `${80 + (index * 60)},${160 - (data.discontinuedStores * 3.2)}`
                ).join(' ')}
              />
              
              
              {/* Data points for Authorized In Stock */}
              {timeSeriesData.map((data, index) => (
                <g key={`auth-in-${index}`}>
                  <circle
                    cx={80 + (index * 60)}
                    cy={160 - (data.authorizedInStock * 3.2)}
                    r="3"
                    fill="#10b981"
                    stroke="white"
                    strokeWidth="1"
                  />
                  {/* Tooltip on hover */}
                  <circle
                    cx={80 + (index * 60)}
                    cy={160 - (data.authorizedInStock * 3.2)}
                    r="8"
                    fill="transparent"
                    className="cursor-pointer hover:fill-green-100"
                  >
                    <title>{`Authorized In Stock ${data.authorizedInStock}`}</title>
                  </circle>
                </g>
              ))}
              
              {/* Data points for Authorized Out of Stock */}
              {timeSeriesData.map((data, index) => (
                <g key={`auth-out-${index}`}>
                  <circle
                    cx={80 + (index * 60)}
                    cy={160 - (data.authorizedOutOfStock * 3.2)}
                    r="3"
                    fill="#f59e0b"
                    stroke="white"
                    strokeWidth="1"
                  />
                  {/* Tooltip on hover */}
                  <circle
                    cx={80 + (index * 60)}
                    cy={160 - (data.authorizedOutOfStock * 3.2)}
                    r="8"
                    fill="transparent"
                    className="cursor-pointer hover:fill-yellow-100"
                  >
                    <title>{`Authorized Out of Stock ${data.authorizedOutOfStock}`}</title>
                  </circle>
                </g>
              ))}
              
              {/* Data points for Unauthorized */}
              {timeSeriesData.map((data, index) => (
                <g key={`unauth-${index}`}>
                  <circle
                    cx={80 + (index * 60)}
                    cy={160 - (data.unauthorizedStores * 3.2)}
                    r="3"
                    fill="#ef4444"
                    stroke="white"
                    strokeWidth="1"
                  />
                  {/* Tooltip on hover */}
                  <circle
                    cx={80 + (index * 60)}
                    cy={160 - (data.unauthorizedStores * 3.2)}
                    r="8"
                    fill="transparent"
                    className="cursor-pointer hover:fill-red-100"
                  >
                    <title>{`Unauthorized ${data.unauthorizedStores}`}</title>
                  </circle>
                </g>
              ))}
              
              {/* Data points for Discontinued */}
              {timeSeriesData.map((data, index) => (
                <g key={`discontinued-${index}`}>
                  <circle
                    cx={80 + (index * 60)}
                    cy={160 - (data.discontinuedStores * 3.2)}
                    r="3"
                    fill="#6b7280"
                    stroke="white"
                    strokeWidth="1"
                  />
                  {/* Tooltip on hover */}
                  <circle
                    cx={80 + (index * 60)}
                    cy={160 - (data.discontinuedStores * 3.2)}
                    r="8"
                    fill="transparent"
                    className="cursor-pointer hover:fill-gray-100"
                  >
                    <title>{`Discontinued ${data.discontinuedStores}`}</title>
                  </circle>
                </g>
              ))}
              
              
            </svg>
          </div>
          
          {/* Chart legend */}
          <div className="mt-4 flex items-center justify-center space-x-4 text-xs text-gray-500 flex-wrap">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-0.5 bg-green-500"></div>
              <span>Auth In Stock</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-0.5 bg-yellow-500"></div>
              <span>Auth Out of Stock</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-0.5 bg-red-500"></div>
              <span>Unauthorized</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-0.5 bg-gray-500"></div>
              <span>Discontinued</span>
            </div>
            <div className="text-gray-400">•</div>
            <div>Hover for details</div>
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
            placeholder="Search stores..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="block w-full rounded-md border border-gray-300 pl-9 pr-3 py-1.5 text-xs text-gray-900 shadow-sm focus:border-primary-500 focus:ring-primary-500"
          />
        </div>
        <div className="flex gap-2 sm:gap-4 flex-wrap">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | 'In Stock' | 'Low Stock' | 'Out of Stock')}
            className="flex-1 sm:flex-none block rounded-md border border-gray-300 px-3 py-1.5 text-xs text-gray-900 focus:border-primary-500 focus:ring-primary-500"
          >
            <option value="all">All Stock Status</option>
            <option value="In Stock">In Stock</option>
            <option value="Low Stock">Low Stock</option>
            <option value="Out of Stock">Out of Stock</option>
          </select>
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
          {/* View Toggle */}
          <div className="flex gap-1 rounded-md bg-gray-100 p-1" role="group">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center px-3 py-1.5 text-xs font-medium rounded-md transition-all duration-200 ${
                viewMode === 'list'
                  ? 'bg-white text-primary-700 shadow-sm border border-primary-200'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
              }`}
            >
              <ListBulletIcon className="h-4 w-4 mr-1.5" />
              List
            </button>
            <button
              type="button"
              onClick={() => setViewMode('map')}
              className={`inline-flex items-center px-3 py-1.5 text-xs font-medium rounded-md transition-all duration-200 ${
                viewMode === 'map'
                  ? 'bg-white text-primary-700 shadow-sm border border-primary-200'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
              }`}
            >
              <MapIcon className="h-4 w-4 mr-1.5" />
              Map
            </button>
          </div>
        </div>
      </div>

      {/* Stores Table or Map */}
      {viewMode === 'list' ? (
        <div className="mt-8 flow-root">
          <div className="overflow-x-auto">
            <div className="inline-block min-w-full align-middle">
              <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 sm:rounded-lg">
                <table className="min-w-full divide-y divide-gray-300">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-xs font-semibold text-gray-900 sm:pl-6">
                        Store
                      </th>
                      <th scope="col" className="px-3 py-3.5 text-left text-xs font-semibold text-gray-900">
                        Stock Status
                      </th>
                      <th scope="col" className="px-3 py-3.5 text-left text-xs font-semibold text-gray-900">
                        Authorization
                      </th>
                      <th scope="col" className="px-3 py-3.5 text-left text-xs font-semibold text-gray-900">
                        Cases in Stock
                      </th>
                      <th scope="col" className="px-3 py-3.5 text-left text-xs font-semibold text-gray-900">
                        Last Restock
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 bg-white">
                    {filteredStores.map((store) => (
                      <tr key={store.storeId}>
                        <td className="whitespace-nowrap py-4 pl-4 pr-3 text-xs sm:pl-6">
                          <div className="font-medium text-gray-900">{store.storeName}</div>
                          <div className="text-gray-500">{store.storeLocation}</div>
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-xs">
                          <span className={classNames(
                            getStatusColor(store.status),
                            'inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset'
                          )}>
                            {store.status}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-xs">
                          <span className={classNames(
                            getStatusColor(store.authorizationStatus),
                            'inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset'
                          )}>
                            {store.authorizationStatus}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-xs text-gray-900">
                          {store.casesInStock} cases
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-xs text-gray-500">
                          {new Date(store.lastRestockDate).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-8">
          <GoogleMap 
            stores={filteredStores.map(store => ({
              id: store.storeId,
              name: store.storeName,
              address: store.storeLocation,
              city: '',
              state: '',
              zipCode: '',
              latitude: Math.random() * 0.1 + 37.7749, // Mock coordinates around San Francisco
              longitude: Math.random() * 0.1 - 122.4194,
              authorizationStatus: store.authorizationStatus,
              stockStatus: store.status,
              stockLevel: store.casesInStock,
              performance: store.casesInStock > 50 ? 'High' : store.casesInStock > 20 ? 'Medium' : 'Low'
            }))}
            height="32rem"
            mode="partner"
          />
        </div>
      )}
    </div>
  )
}
