import { Routes, Route, Navigate } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import Templates from './pages/Templates'
import Documents from './pages/Documents'
import Billing from './pages/Billing'
import Settings from './pages/Settings'
import Profile from './pages/Profile'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/templates" replace />} />
      <Route element={<MainLayout />}>
        <Route path="/templates" element={<Templates />} />
        <Route path="/documents" element={<Documents />} />
        <Route path="/billing" element={<Billing />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/profile" element={<Profile />} />
      </Route>
    </Routes>
  )
}

export default App
