import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  // Get active session
  const sessionUser = JSON.parse(localStorage.getItem('user'));

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path ? 'active' : '';

  return (
    <nav className="navbar navbar-expand-lg navbar-dark navbar-custom py-3 mb-4 shadow">
      <div className="container">
        <Link className="navbar-brand navbar-brand-custom" to="/">
          <i className="bi bi-car-front-fill text-warning"></i>
          <span>Car Rental</span>
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav me-auto">
            <li className="nav-item">
              <Link className={`nav-link nav-link-custom ${isActive('/')}`} to="/">Home</Link>
            </li>

            {sessionUser && sessionUser.role === 'customer' && (
              <li className="nav-item">
                <Link className={`nav-link nav-link-custom ${isActive('/my-bookings')}`} to="/my-bookings">My Bookings</Link>
              </li>
            )}

            {sessionUser && sessionUser.role === 'admin' && (
              <>
                <li className="nav-item">
                  <Link className={`nav-link nav-link-custom ${isActive('/add-company')}`} to="/add-company">Add Company</Link>
                </li>
                <li className="nav-item">
                  <Link className={`nav-link nav-link-custom ${isActive('/add-variant')}`} to="/add-variant">Add Variant</Link>
                </li>
                <li className="nav-item">
                  <Link className={`nav-link nav-link-custom ${isActive('/all-variants')}`} to="/all-variants">All Variants</Link>
                </li>
                <li className="nav-item">
                  <Link className={`nav-link nav-link-custom ${isActive('/bookings')}`} to="/bookings">Bookings</Link>
                </li>
                <li className="nav-item">
                  <Link className={`nav-link nav-link-custom ${isActive('/customers')}`} to="/customers">Customers</Link>
                </li>
                <li className="nav-item">
                  <Link className={`nav-link nav-link-custom ${isActive('/register-admin')}`} to="/register-admin">Register Admin</Link>
                </li>
              </>
            )}
          </ul>

          <div className="d-flex align-items-center gap-3">
            {sessionUser ? (
              <>
                <span className="text-white">
                  <i className="bi bi-person-circle text-warning me-1"></i>
                  Welcome, <strong>{sessionUser.firstName}</strong> ({sessionUser.role})
                </span>
                <button className="btn btn-outline-danger btn-sm px-3" onClick={handleLogout}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link className="btn btn-orange-outline btn-sm" to="/login">
                  Login User
                </Link>
                <Link className="btn btn-orange btn-sm" to="/register">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
