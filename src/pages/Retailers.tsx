import { useState, Fragment } from 'react'
import { MagnifyingGlassIcon } from '@heroicons/react/20/solid'
import { PlusIcon, PencilIcon, ClockIcon } from '@heroicons/react/24/outline'
import { toast, Toaster } from 'react-hot-toast'
import { Dialog, Transition } from '@headlessui/react'
import { useNavigate } from 'react-router-dom'

type Retailer = {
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

// Sample data - in a real app, this would come from an API
const retailersData: Retailer[] = [
  {
    id: 'ret_1',
    name: 'Metro Supermarkets',
    email: 'orders@metrosuper.com',
    retailerType: 'Chain Store',
    status: 'Active',
    totalRevenue: 15499.99,
    lastOrderDate: '2024-03-20',
    joinDate: '2023-06-15',
    ordersCount: 45,
    storeCount: 12
  },
  {
    id: 'ret_2',
    name: 'Downtown Liquor Store',
    email: 'manager@downtownliquor.com',
    retailerType: 'Independent',
    status: 'Active',
    totalRevenue: 2899.50,
    lastOrderDate: '2024-03-18',
    joinDate: '2024-01-10',
    ordersCount: 8,
    storeCount: 1
  },
  {
    id: 'ret_3',
    name: 'Wine & Spirits Plus',
    email: 'purchasing@winespiritsplus.com',
    retailerType: 'Big Box',
    status: 'Active',
    totalRevenue: 45299.75,
    lastOrderDate: '2024-03-15',
    joinDate: '2022-11-20',
    ordersCount: 67,
    storeCount: 8
  },
  {
    id: 'ret_4',
    name: 'Corner Market',
    email: 'owner@cornermarket.com',
    retailerType: 'Small Retailer',
    status: 'Active',
    totalRevenue: 899.25,
    lastOrderDate: '2024-03-10',
    joinDate: '2024-02-01',
    ordersCount: 3,
    storeCount: 1
  },
  {
    id: 'ret_5',
    name: 'Beverage World',
    email: 'orders@beverageworld.com',
    retailerType: 'Chain Store',
    status: 'Inactive',
    totalRevenue: 12599.00,
    lastOrderDate: '2024-02-15',
    joinDate: '2023-08-05',
    ordersCount: 23,
    storeCount: 5
  }
]

function classNames(...classes: string[]) {
  return classes.filter(Boolean).join(' ')
}

export default function Retailers() {
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'Active' | 'Inactive'>('all')
  const [typeFilter, setTypeFilter] = useState<'all' | 'Big Box' | 'Small Retailer' | 'Chain Store' | 'Independent'>('all')
  const [retailers, setRetailers] = useState<Retailer[]>(retailersData)
  const [isExpireDialogOpen, setIsExpireDialogOpen] = useState(false)
  const [retailerToExpire, setRetailerToExpire] = useState<Retailer | null>(null)
  const navigate = useNavigate()

  const filteredRetailers = retailers.filter(retailer => {
    const matchesSearch = 
      retailer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      retailer.email.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = statusFilter === 'all' || retailer.status === statusFilter
    const matchesType = typeFilter === 'all' || retailer.retailerType === typeFilter
    
    return matchesSearch && matchesStatus && matchesType
  })

  const handleRetailerClick = (retailer: Retailer) => {
    navigate(`/retailers/${retailer.id}`)
  }

  const handleExpireClick = (retailer: Retailer) => {
    setRetailerToExpire(retailer)
    setIsExpireDialogOpen(true)
  }

  const handleExpireConfirm = () => {
    if (!retailerToExpire) return

    const newStatus = retailerToExpire.status === 'Active' ? 'Inactive' : 'Active'
    
    setRetailers(prevRetailers => 
      prevRetailers.map(retailer => 
        retailer.id === retailerToExpire.id ? { ...retailer, status: newStatus } : retailer
      ))
    
    toast.success(`${retailerToExpire.name} ${newStatus === 'Active' ? 'activated' : 'expired'} successfully!`, {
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
    
    setIsExpireDialogOpen(false)
    setRetailerToExpire(null)
  }


  return (
    <div>
      <div className="mb-8">
        <div className="flex flex-col items-center sm:items-start sm:flex-row sm:items-center">
          <div className="flex-auto text-center sm:text-left">
            <h1 className="text-lg sm:text-xl font-semibold leading-6 text-gray-900">
              Customers
            </h1>
            <p className="mt-2 text-xs text-gray-700 hidden sm:block">
              View and manage your retail customer relationships.
            </p>
          </div>
          <div className="mt-4 sm:mt-0 flex items-center space-x-3">
            <button
              type="button"
              onClick={() => navigate('/retailers/add')}
              className="inline-flex items-center rounded-md bg-primary-600 px-3 py-2 text-xs font-medium text-white shadow-sm hover:bg-primary-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
            >
              <PlusIcon className="-ml-0.5 mr-1.5 h-4 w-4" aria-hidden="true" />
              Add Retailer
            </button>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
          <div className="relative flex-1">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <MagnifyingGlassIcon className="h-4 w-4 text-gray-400" aria-hidden="true" />
            </div>
            <input
              type="text"
              placeholder="Search retailers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full rounded-md border border-gray-300 pl-9 pr-3 py-1.5 text-xs text-gray-900 shadow-sm focus:border-primary-500 focus:ring-primary-500"
            />
          </div>
          <div className="flex gap-2 sm:gap-4">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | 'Active' | 'Inactive')}
              className="flex-1 sm:flex-none block rounded-md border border-gray-300 px-3 py-1.5 text-xs text-gray-900 focus:border-primary-500 focus:ring-primary-500"
            >
              <option value="all">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as 'all' | 'Big Box' | 'Small Retailer' | 'Chain Store' | 'Independent')}
              className="flex-1 sm:flex-none block rounded-md border border-gray-300 px-3 py-1.5 text-xs text-gray-900 focus:border-primary-500 focus:ring-primary-500"
            >
              <option value="all">All Types</option>
              <option value="Big Box">Big Box</option>
              <option value="Small Retailer">Small Retailer</option>
              <option value="Chain Store">Chain Store</option>
              <option value="Independent">Independent</option>
            </select>
          </div>
        </div>
      </div>

      <div className="mt-8 flow-root">
        <div className="overflow-x-auto">
          <div className="inline-block min-w-full align-middle">
            <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 sm:rounded-lg">
              <table className="min-w-full divide-y divide-gray-300">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-xs font-semibold text-gray-900 sm:pl-6">
                      Customer
                    </th>
                    <th scope="col" className="px-3 py-3.5 text-left text-xs font-semibold text-gray-900">
                      Type
                    </th>
                    <th scope="col" className="px-3 py-3.5 text-left text-xs font-semibold text-gray-900">
                      Total Sales (YTD)
                    </th>
                    <th scope="col" className="px-3 py-3.5 text-left text-xs font-semibold text-gray-900">
                      Last Order
                    </th>
                    <th scope="col" className="px-3 py-3.5 text-left text-xs font-semibold text-gray-900">
                      Stores
                    </th>
                    <th scope="col" className="px-3 py-3.5 text-left text-xs font-semibold text-gray-900">
                      Status
                    </th>
                    <th scope="col" className="px-3 py-3.5 text-left text-xs font-semibold text-gray-900">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {filteredRetailers.map((retailer) => (
                    <tr 
                      key={retailer.id}
                      onClick={() => handleRetailerClick(retailer)}
                      className="cursor-pointer hover:bg-gray-50 transition-colors"
                    >
                      <td className="whitespace-nowrap py-4 pl-4 pr-3 text-xs sm:pl-6">
                        <div className="font-medium text-gray-900">{retailer.name}</div>
                        <div className="text-gray-500">
                          <a 
                            href={`mailto:${retailer.email}`} 
                            className="hover:text-primary-600"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {retailer.email}
                          </a>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-xs text-gray-500">
                        {retailer.retailerType}
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-xs text-gray-900">
                        ${retailer.totalRevenue.toLocaleString()}
                        <div className="text-xs text-gray-500">
                          {retailer.ordersCount} order{retailer.ordersCount !== 1 ? 's' : ''}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-xs text-gray-500">
                        {new Date(retailer.lastOrderDate).toLocaleDateString()}
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-xs text-gray-900">
                        {retailer.storeCount} store{retailer.storeCount !== 1 ? 's' : ''}
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-xs">
                        <span className={classNames(
                          retailer.status === 'Active'
                            ? 'bg-green-50 text-green-700 ring-green-600/20'
                            : 'bg-gray-50 text-gray-600 ring-gray-500/10',
                          'inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset'
                        )}>
                          {retailer.status}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-xs text-left flex gap-2">
                        <button
                          type="button"
                          className="inline-flex items-center rounded-full p-1.5 text-gray-400 hover:text-primary-600 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500 group"
                          title="Edit"
                          onClick={(e) => {
                            e.stopPropagation()
                            // Store retailer data for editing
                            localStorage.setItem('savedRetailers', JSON.stringify([retailer]))
                            navigate(`/retailers/edit/${retailer.id}`)
                          }}
                        >
                          <PencilIcon className="h-4 w-4" aria-hidden="true" />
                          <span className="sr-only">Edit</span>
                        </button>
                        <button
                          type="button"
                          className="inline-flex items-center rounded-full p-1.5 text-gray-400 hover:text-orange-600 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-orange-500 group"
                          title={retailer.status === 'Active' ? 'Expire' : 'Activate'}
                          onClick={(e) => {
                            e.stopPropagation()
                            handleExpireClick(customer)
                          }}
                        >
                          <ClockIcon className="h-4 w-4" aria-hidden="true" />
                          <span className="sr-only">{retailer.status === 'Active' ? 'Expire' : 'Activate'}</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Expire/Activate Confirmation Dialog */}
      <Transition.Root show={isExpireDialogOpen} as={Fragment}>
        <Dialog as="div" className="relative z-10" onClose={setIsExpireDialogOpen}>
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
          </Transition.Child>

          <div className="fixed inset-0 z-10 overflow-y-auto">
            <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                enterTo="opacity-100 translate-y-0 sm:scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 translate-y-0 sm:scale-100"
                leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
              >
                <Dialog.Panel className="relative transform overflow-hidden rounded-lg bg-white px-4 pb-4 pt-5 text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg sm:p-6">
                  <div className="sm:flex sm:items-start">
                    <div className={`mx-auto flex h-8 w-8 items-center justify-center rounded-full ${
                      customerToExpire?.status === 'Active' ? 'bg-orange-50' : 'bg-green-50'
                    }`}>
                      <ClockIcon className={`h-5 w-5 ${
                        customerToExpire?.status === 'Active' ? 'text-orange-600' : 'text-green-600'
                      }`} aria-hidden="true" />
                    </div>
                    <div className="mt-3 text-center sm:ml-4 sm:mt-0 sm:text-left">
                      <Dialog.Title as="h3" className="text-base font-semibold leading-6 text-gray-900">
                        {customerToExpire?.status === 'Active' ? 'Expire Customer' : 'Activate Customer'}
                      </Dialog.Title>
                      <div className="mt-2">
                        <p className="text-xs text-gray-500">
                          Are you sure you want to {customerToExpire?.status === 'Active' ? 'expire' : 'activate'} <strong>{customerToExpire?.name}</strong>?
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-5 sm:mt-4 sm:flex sm:flex-row-reverse">
                    <button
                      type="button"
                      className={`inline-flex w-full justify-center rounded-md px-3 py-2 text-xs font-semibold shadow-sm sm:ml-3 sm:w-auto ${
                        customerToExpire?.status === 'Active' 
                          ? 'bg-orange-600 text-white hover:bg-orange-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600'
                          : 'bg-green-600 text-white hover:bg-green-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600'
                      }`}
                      onClick={handleExpireConfirm}
                    >
                      {customerToExpire?.status === 'Active' ? 'Expire' : 'Activate'}
                    </button>
                    <button
                      type="button"
                      className="mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-xs font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 sm:mt-0 sm:w-auto"
                      onClick={() => setIsExpireDialogOpen(false)}
                    >
                      Cancel
                    </button>
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition.Root>

      <Toaster />
    </div>
  )
} 