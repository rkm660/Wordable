import { Routes, Route } from 'react-router-dom'
import { useAuth0 } from '@auth0/auth0-react'
import MainLayout from './layouts/MainLayout'
import ProtectedRoute from './components/ProtectedRoute'
import LoadingSpinner from './components/LoadingSpinner'
import AuthCallback from './components/AuthCallback'

// Pages
import Home from './pages/Home'
import Dashboard from './pages/Dashboard'
import NotFound from './pages/NotFound'
import Inventory from './pages/Inventory'
import AddProduct from './pages/AddProduct'
import EditProduct from './pages/EditProduct'
import Orders from './pages/Orders'
import EditOrder from './pages/EditOrder'
import Partners from './pages/Partners'
import PartnerDetail from './pages/PartnerDetail'
import PartnerProductDetail from './pages/PartnerProductDetail'
import AddPartner from './pages/AddPartner'
import EditPartner from './pages/EditPartner'
import Customers from './pages/Customers'
import CustomerDetail from './pages/CustomerDetail'
import CustomerProductDetail from './pages/CustomerProductDetail'
import AddCustomer from './pages/AddCustomer'
import EditCustomer from './pages/EditCustomer'
import Assistant from './pages/Assistant'
import Settings from './pages/Settings'
import Reporting from './pages/Reporting'

function App() {
  const { isLoading } = useAuth0()

  if (isLoading) {
    return <LoadingSpinner />
  }

  return (
    <>
      <AuthCallback />
      <Routes>
        <Route path="/" element={<Home />} />
        
        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/inventory" element={<Inventory />} />
            <Route path="/inventory/add" element={<AddProduct />} />
            <Route path="/inventory/edit/:productId" element={<EditProduct />} />
            <Route path="/partners" element={<Partners />} />
            <Route path="/partners/:partnerId" element={<PartnerDetail />} />
            <Route path="/partners/:partnerId/products/:productId" element={<PartnerProductDetail />} />
            <Route path="/partners/add" element={<AddPartner />} />
            <Route path="/partners/edit/:partnerId" element={<EditPartner />} />
            <Route path="/customers" element={<Customers />} />
            <Route path="/customers/:customerId" element={<CustomerDetail />} />
            <Route path="/customers/:customerId/products/:productId" element={<CustomerProductDetail />} />
            <Route path="/customers/add" element={<AddCustomer />} />
            <Route path="/customers/edit/:customerId" element={<EditCustomer />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/orders/edit/:orderId" element={<EditOrder />} />
            <Route path="/reporting" element={<Reporting />} />
            <Route path="/assistant" element={<Assistant />} />
            <Route path="/settings" element={<Settings />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  )
}

export default App
