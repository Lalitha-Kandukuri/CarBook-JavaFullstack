import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

const Home = () => {
  const [variants, setVariants] = useState([]);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [bookingVariant, setBookingVariant] = useState(null); // variant object being booked
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [totalDays, setTotalDays] = useState(0);
  const [totalBill, setTotalBill] = useState(0);
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  // Get session user
  const sessionUser = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    fetchVariants();
  }, []);

  const fetchVariants = async () => {
    try {
      const response = await api.get('/api/car/variant/all');
      setVariants(response.data);
    } catch (err) {
      setError('Failed to fetch car variants. Make sure backend services are online.');
    }
  };

  // Calculate days & bill when dates change
  useEffect(() => {
    if (startDate && endDate && bookingVariant) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      
      if (end >= start) {
        const timeDiff = Math.abs(end.getTime() - start.getTime());
        const days = Math.ceil(timeDiff / (1000 * 3600 * 24)) + 1; // inclusive
        setTotalDays(days);
        setTotalBill(days * bookingVariant.price);
      } else {
        setTotalDays(0);
        setTotalBill(0);
      }
    } else {
      setTotalDays(0);
      setTotalBill(0);
    }
  }, [startDate, endDate, bookingVariant]);

  const handleBookClick = (variant) => {
    if (!sessionUser) {
      navigate('/login');
      return;
    }
    if (sessionUser.role !== 'customer') {
      alert('Only customers can request a booking!');
      return;
    }
    setBookingVariant(variant);
    setStartDate('');
    setEndDate('');
    setSuccess('');
    setError('');
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (totalDays <= 0) {
      setError('End Date must be equal to or after Start Date.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await api.post('/api/booking/add', {
        customerId: sessionUser.id,
        variantId: bookingVariant.id,
        startDate,
        endDate,
        totalDays,
        totalBill
      });

      if (response.data.success) {
        setSuccess('Booking request submitted! View details in "My Bookings".');
        setTimeout(() => {
          setBookingVariant(null);
          navigate('/my-bookings');
        }, 2000);
      } else {
        setError(response.data.message || 'Failed to submit booking.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error submitting booking request.');
    } finally {
      setSubmitting(false);
    }
  };

  // Filter variants
  const filteredVariants = variants.filter(v => 
    v.name.toLowerCase().includes(search.toLowerCase()) ||
    v.company.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="container fade-in my-4">
      {/* Banner */}
      <div className="p-5 mb-4 rounded-3 text-center" style={{ 
        backgroundImage: 'linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.7)), url("https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&q=80&w=1200")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        border: '1px solid var(--border-color)'
      }}>
        <h1 className="display-4 fw-bold text-white mb-2">Ride New Models Car</h1>
        <h4 className="text-warning mb-4">Starting at just ₹1499/- per day</h4>
        <span className="badge bg-warning text-dark px-4 py-2 text-uppercase fw-bold fs-6">Take a ride now...</span>
      </div>

      {error && <div className="alert alert-danger py-2">{error}</div>}

      {/* Booking Form Card Overlay */}
      {bookingVariant && (
        <div className="custom-card mb-4 border-warning bg-dark p-4 fade-in">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h4 className="text-warning"><i className="bi bi-calendar-check me-2"></i>Book {bookingVariant.company.name} {bookingVariant.name}</h4>
            <button className="btn btn-close btn-close-white" onClick={() => setBookingVariant(null)}></button>
          </div>
          {success && <div className="alert alert-success py-2">{success}</div>}
          <form onSubmit={handleBookingSubmit} className="row g-3">
            <div className="col-md-3">
              <label className="form-label">Start Date</label>
              <input 
                type="date" 
                className="form-control" 
                value={startDate}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setStartDate(e.target.value)}
                required
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">End Date</label>
              <input 
                type="date" 
                className="form-control" 
                value={endDate}
                min={startDate || new Date().toISOString().split('T')[0]}
                onChange={(e) => setEndDate(e.target.value)}
                required
              />
            </div>
            <div className="col-md-2">
              <label className="form-label text-white">Total Days</label>
              <div className="form-control bg-secondary text-white fw-bold">{totalDays} Days</div>
            </div>
            <div className="col-md-2">
              <label className="form-label text-warning">Total Bill</label>
              <div className="form-control bg-secondary text-warning fw-bold">₹{totalBill}</div>
            </div>
            <div className="col-md-2 d-grid align-items-end">
              <button 
                type="submit" 
                className="btn btn-orange py-2"
                disabled={submitting}
              >
                {submitting ? 'Booking...' : 'Confirm Request'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Search box */}
      <div className="row justify-content-center mb-4">
        <div className="col-md-8">
          <div className="input-group shadow-sm">
            <span className="input-group-text bg-dark border-secondary text-warning"><i className="bi bi-search"></i></span>
            <input 
              type="text" 
              className="form-control" 
              placeholder="Search by car name or company..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Variant Cards grid */}
      <h3 className="text-warning mb-4"><i className="bi bi-fire me-2"></i>Available Variants</h3>
      <div className="row row-cols-1 row-cols-md-3 g-4">
        {filteredVariants.length === 0 ? (
          <div className="col-12 text-center text-muted py-5">
            No variants matched your search criteria.
          </div>
        ) : (
          filteredVariants.map(v => (
            <div className="col" key={v.id}>
              <div className="custom-card h-100 flex-column d-flex">
                {v.image ? (
                  <img 
                    src={v.image} 
                    alt={v.name} 
                    style={{ width: '100%', height: '220px', objectFit: 'cover' }}
                  />
                ) : (
                  <div className="bg-secondary text-white text-center py-5" style={{ height: '220px' }}>
                    No Image Available
                  </div>
                )}
                <div className="card-body bg-dark p-4 flex-grow-1 d-flex flex-column justify-content-between">
                  <div>
                    <h5 className="text-warning fw-bold">{v.company.name} {v.name}</h5>
                    <p className="text-muted small mb-3" style={{ height: '45px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {v.description}
                    </p>
                    <div className="row text-white mb-3">
                      <div className="col-6 mb-2 text-start">
                        <i className="bi bi-fuel-pump text-warning me-1"></i> {v.fuelType}
                      </div>
                      <div className="col-6 mb-2 text-start">
                        <i className="bi bi-people text-warning me-1"></i> {v.seatCapacity} Seats
                      </div>
                      <div className="col-6 mb-2 text-start">
                        <i className="bi bi-gear text-warning me-1"></i> {v.model}
                      </div>
                      <div className="col-6 mb-2 text-start">
                        <i className="bi bi-snowflake text-warning me-1"></i> AC: {v.isAc}
                      </div>
                    </div>
                  </div>
                  <div>
                    <hr className="bg-secondary mb-3" />
                    <div className="d-flex justify-content-between align-items-center">
                      <div>
                        <span className="text-muted small">Daily Rent</span>
                        <h4 className="text-warning mb-0">₹{v.price}</h4>
                      </div>
                      <button 
                        className="btn btn-orange btn-sm"
                        onClick={() => handleBookClick(v)}
                      >
                        Book Now
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Home;
