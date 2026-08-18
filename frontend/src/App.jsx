import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import RegisterAdmin from './pages/RegisterAdmin';
import AddCompany from './pages/AddCompany';
import AddVariant from './pages/AddVariant';
import AllVariants from './pages/AllVariants';
import ViewVehicle from './pages/ViewVehicle';
import Bookings from './pages/Bookings';
import MyBookings from './pages/MyBookings';
import Customers from './pages/Customers';

function App() {
  return (
    <Router>
      <div className="App">
        {/* Navigation Bar */}
        <Navbar />
        
        {/* Main Viewport Container */}
        <div className="container-fluid py-2">
          <Routes>
            {/* Core Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            {/* Customer Routes */}
            <Route path="/my-bookings" element={<MyBookings />} />
            
            {/* Admin Routes */}
            <Route path="/register-admin" element={<RegisterAdmin />} />
            <Route path="/add-company" element={<AddCompany />} />
            <Route path="/add-variant" element={<AddVariant />} />
            <Route path="/all-variants" element={<AllVariants />} />
            <Route path="/variant/:variantId/vehicles" element={<ViewVehicle />} />
            <Route path="/bookings" element={<Bookings />} />
            <Route path="/customers" element={<Customers />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
