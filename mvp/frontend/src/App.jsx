import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Register from './pages/Register'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Clients from './pages/Clients'
import Invoices from './pages/Invoices'
import Followups from './pages/Followups'
import Promises from './pages/Promises'
import Import from './pages/Import'

function Guard({ children }) {
  if (!localStorage.getItem('token')) return <Navigate to="/login" replace />
  return children
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/*"
          element={
            <Guard>
              <Layout>
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/clients" element={<Clients />} />
                  <Route path="/invoices" element={<Invoices />} />
                  <Route path="/followups" element={<Followups />} />
                  <Route path="/promises" element={<Promises />} />
                  <Route path="/import" element={<Import />} />
                </Routes>
              </Layout>
            </Guard>
          }
        />
      </Routes>
    </BrowserRouter>
  )
}
