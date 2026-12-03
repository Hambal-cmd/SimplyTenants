import { BrowserRouter, Routes, Route } from 'react-router-dom'
import AuthProvider from './context/AuthProvider'
import ProtectedRoute from './components/auth/ProtectedRoute'
import Layout from './components/layout/Layout'
import Home from './pages/Home'
import Listings from './pages/Listing'
import ListingDetail from './pages/ListingDetail'
import AddProperty from './pages/AddProperty'
import Auth from './pages/Auth'
import RoommateFinder from './pages/RoomateFinder'
import LegalHelp from './pages/LegalHelp'
import HeatMapPage from './pages/HeatMapPage'

export default function App() {
  return (
    // AuthProvider makes "who is logged in" available to every page
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Every page inside this route gets the Navbar from Layout */}
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/listings" element={<Listings />} />
            <Route path="/listings/:id" element={<ListingDetail />} />

            {/* Only logged-in owners can open these two. The key keeps their form state separate. */}
            <Route
              path="/add-property"
              element={
                <ProtectedRoute role="owner">
                  <AddProperty key="create" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/listings/:id/edit"
              element={
                <ProtectedRoute role="owner">
                  <AddProperty key="edit" />
                </ProtectedRoute>
              }
            />

            <Route path="/login" element={<Auth mode="signin" />} />
            <Route path="/signup" element={<Auth mode="signup" />} />
            <Route path="/roommates" element={<RoommateFinder />} />
            <Route path="/legal-help" element={<LegalHelp />} />
            <Route path="/heatmap" element={<HeatMapPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
