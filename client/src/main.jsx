import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { AuthProvider } from './context.jsx';
import { Navbar, Protected } from './components.jsx';
import { Home, Destinations, DestinationDetail, Packages, PackageDetail } from './pages/Public.jsx';
import { Login, Register, Profile } from './pages/Auth.jsx';
import { Trips, Itinerary } from './pages/Trips.jsx';
import { Checkout, MyBookings, BookingDetail } from './pages/Bookings.jsx';
import { Dashboard } from './pages/Dashboards.jsx';
import './styles.css';

const NotFound = () => <div className="wrap"><h1>Page not found</h1><p>That page does not exist. <Link to="/">Go home</Link></p></div>;
createRoot(document.getElementById('root')).render(
  <BrowserRouter><AuthProvider><Navbar /><main>
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/destinations" element={<Destinations />} /><Route path="/destinations/:id" element={<DestinationDetail />} />
      <Route path="/packages" element={<Packages />} /><Route path="/packages/:id" element={<PackageDetail />} />
      <Route path="/login" element={<Login />} /><Route path="/register" element={<Register />} />
      <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
      <Route path="/profile" element={<Protected><Profile /></Protected>} />
      <Route path="/trips" element={<Protected roles={['traveller']}><Trips /></Protected>} />
      <Route path="/trips/:id" element={<Protected roles={['traveller']}><Itinerary /></Protected>} />
      <Route path="/checkout/:id" element={<Protected roles={['traveller']}><Checkout /></Protected>} />
      <Route path="/bookings" element={<Protected roles={['traveller']}><MyBookings /></Protected>} />
      <Route path="/bookings/:id" element={<Protected><BookingDetail /></Protected>} />
      <Route path="*" element={<NotFound />} />
    </Routes></main></AuthProvider></BrowserRouter>);
