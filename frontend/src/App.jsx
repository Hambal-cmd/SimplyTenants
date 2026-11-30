import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/layout/Layout'
import Home from './pages/Home'
import Listings from './pages/Listing'
import ListingDetail from './pages/ListingDetail'
import AddProperty from './pages/AddProperty'
import Auth from './pages/Auth'
import RoommateFinder from './pages/RoomateFinder'
import LegalHelp from './pages/LegalHelp'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Every page inside this route gets the Navbar from Layout */}
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/listings" element={<Listings />} />
          <Route path="/listings/:id" element={<ListingDetail />} />
          {/* The same form page is used to create and to edit. The key keeps their state separate. */}
          <Route path="/add-property" element={<AddProperty key="create" />} />
          <Route path="/listings/:id/edit" element={<AddProperty key="edit" />} />
          <Route path="/login" element={<Auth mode="signin" />} />
          <Route path="/signup" element={<Auth mode="signup" />} />
          <Route path="/roommates" element={<RoommateFinder />} />
          <Route path="/legal-help" element={<LegalHelp />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
