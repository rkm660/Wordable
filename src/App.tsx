import { Routes, Route } from 'react-router-dom'
import { useAuth0 } from '@auth0/auth0-react'
import MainLayout from './layouts/MainLayout'
import ProtectedRoute from './components/ProtectedRoute'
import LoadingSpinner from './components/LoadingSpinner'
import AuthCallback from './components/AuthCallback'
import { FilesProvider } from './contexts/FilesContext'

// Pages
import Home from './pages/Home'
import NotFound from './pages/NotFound'
import Settings from './pages/Settings'
import Profile from './pages/Profile'
import Overview from './pages/Overview'
import Chat from './pages/Chat'
import Tasks from './pages/Tasks'
import Files from './pages/Files'
import Releases from './pages/Releases'
import Monitoring from './pages/Monitoring'
import Integrations from './pages/Integrations'
import Billing from './pages/Billing'
import Configuration from './pages/Configuration'

function App() {
  const { isLoading } = useAuth0()

  if (isLoading) {
    return <LoadingSpinner />
  }

  return (
    <FilesProvider>
      <AuthCallback />
      <Routes>
        <Route path="/" element={<Home />} />
        
        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            <Route path="/overview" element={<Overview />} />
            <Route path="/chat" element={<Chat />} />
            <Route path="/tasks" element={<Tasks />} />
            <Route path="/files" element={<Files />} />
            <Route path="/releases" element={<Releases />} />
            <Route path="/monitoring" element={<Monitoring />} />
            <Route path="/integrations" element={<Integrations />} />
            <Route path="/billing" element={<Billing />} />
            <Route path="/configuration" element={<Configuration />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/profile" element={<Profile />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </FilesProvider>
  )
}

export default App
