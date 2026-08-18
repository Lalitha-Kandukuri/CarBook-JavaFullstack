import React, { useState, useEffect } from 'react';
import api from '../api';

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [payingBooking, setPayingBooking] = useState(null); // when not null, shows payment form
  const [paymentDetails, setPaymentDetails] = useState({
    cardName: '',
    cardNumber: '',
    expiry: '',
    cvv: '',
    paymentMode: 'Card'
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // Get active session user
  const sessionUser = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    if (sessionUser) {
      fetchMyBookings();
    }
  }, []);

  const fetchMyBookings = async () => {
    try {
      const response = await api.get(`/api/booking/customer/${sessionUser.id}`);
      setBookings(response.data);
    } catch (err) {
      setError('Failed to fetch bookings.');
    }
  };

  const handlePayClick = (booking) => {
    setPayingBooking(booking);
    setPaymentDetails({
      cardName: '',
      cardNumber: '',
      expiry: '',
      cvv: '',
      paymentMode: 'Card'
    });
    setError('');
    setSuccess('');
  };

  const handlePaymentChange = (e) => {
    setPaymentDetails({
      ...paymentDetails,
      [e.target.name]: e.target.value
    });
  };

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    // Mock validation
    if (paymentDetails.paymentMode === 'Card') {
      if (paymentDetails.cardNumber.length < 16) {
        setError('Invalid card number. Must be 16 digits.');
        setLoading(false);
        return;
      }
      if (paymentDetails.cvv.length < 3) {
        setError('Invalid CVV.');
        setLoading(false);
        return;
      }
    }

    try {
      // Generate transaction ID
      const txId = 'TXN' + Date.now();
      const response = await api.post('/api/booking/pay', {
        bookingId: payingBooking.id,
        amount: payingBooking.totalBill,
        paymentMode: paymentDetails.paymentMode,
        transactionId: txId
      });

      if (response.data.success) {
        setSuccess('Payment successful! Booking confirmed.');
        setPayingBooking(null);
        fetchMyBookings();
      } else {
        setError(response.data.message || 'Payment failed.');
      }
    } catch (err) {
      setError('Error processing payment.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container fade-in my-4">
      <h2 className="mb-4 text-warning"><i className="bi bi-calendar3 me-2"></i>My Booking History</h2>

      {error && <div className="alert alert-danger py-2">{error}</div>}
      {success && <div className="alert alert-success py-2">{success}</div>}

      {/* Payment Form Overlay */}
      {payingBooking && (
        <div className="custom-card mb-4 border-warning bg-dark p-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="text-warning"><i className="bi bi-credit-card-2-front-fill me-2"></i>Complete Payment: ₹{payingBooking.totalBill}</h5>
            <button className="btn btn-close btn-close-white" onClick={() => setPayingBooking(null)}></button>
          </div>
          <form onSubmit={handlePaymentSubmit}>
            <div className="row">
              <div className="col-md-4 mb-3">
                <label className="form-label">Payment Mode</label>
                <select 
                  name="paymentMode" 
                  className="form-select"
                  value={paymentDetails.paymentMode}
                  onChange={handlePaymentChange}
                  required
                >
                  <option value="Card">Credit/Debit Card</option>
                  <option value="UPI">UPI / GPay</option>
                  <option value="NetBanking">Net Banking</option>
                </select>
              </div>

              {paymentDetails.paymentMode === 'Card' ? (
                <>
                  <div className="col-md-8 mb-3">
                    <label className="form-label">Card Holder Name</label>
                    <input 
                      type="text" 
                      name="cardName"
                      className="form-control" 
                      placeholder="Name on Card"
                      value={paymentDetails.cardName}
                      onChange={handlePaymentChange}
                      required
                    />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Card Number</label>
                    <input 
                      type="text" 
                      name="cardNumber"
                      className="form-control" 
                      maxLength="16"
                      placeholder="16-digit Card Number"
                      value={paymentDetails.cardNumber}
                      onChange={handlePaymentChange}
                      required
                    />
                  </div>
                  <div className="col-md-3 mb-3">
                    <label className="form-label">Expiry (MM/YY)</label>
                    <input 
                      type="text" 
                      name="expiry"
                      className="form-control" 
                      placeholder="MM/YY"
                      value={paymentDetails.expiry}
                      onChange={handlePaymentChange}
                      required
                    />
                  </div>
                  <div className="col-md-3 mb-3">
                    <label className="form-label">CVV</label>
                    <input 
                      type="password" 
                      name="cvv"
                      className="form-control" 
                      maxLength="3"
                      placeholder="123"
                      value={paymentDetails.cvv}
                      onChange={handlePaymentChange}
                      required
                    />
                  </div>
                </>
              ) : (
                <div className="col-md-8 mb-3 d-flex align-items-center">
                  <div className="text-warning small pt-4">
                    <i className="bi bi-info-circle-fill me-1"></i> Mock payment details will be auto-generated for UPI/Net Banking. Click "Make Payment" to verify.
                  </div>
                </div>
              )}
            </div>

            <div className="d-flex justify-content-end gap-2 mt-3">
              <button type="button" className="btn btn-secondary" onClick={() => setPayingBooking(null)}>Cancel</button>
              <button 
                type="submit" 
                className="btn btn-orange px-4"
                disabled={loading}
              >
                {loading ? 'Processing...' : `Pay ₹${payingBooking.totalBill}`}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Bookings table */}
      <div className="table-responsive shadow border rounded bg-dark">
        <table className="table table-custom table-dark table-hover mb-0 text-center">
          <thead>
            <tr>
              <th>Booking ID</th>
              <th>Car Variant</th>
              <th>Start Date</th>
              <th>End Date</th>
              <th>Total Days</th>
              <th>Rent per day</th>
              <th>Total Bill</th>
              <th>Status</th>
              <th>Payment Status</th>
              <th>Assigned Car</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {bookings.length === 0 ? (
              <tr>
                <td colSpan="11" className="py-4 text-muted">You have not requested any bookings yet. Go to Home to book a car!</td>
              </tr>
            ) : (
              bookings.map(b => (
                <tr key={b.id}>
                  <td>{b.id}</td>
                  <td className="fw-bold text-white">
                    {b.variant ? `${b.variant.company.name} ${b.variant.name}` : `Variant ID: ${b.variantId}`}
                  </td>
                  <td>{b.startDate}</td>
                  <td>{b.endDate}</td>
                  <td>{b.totalDays} Days</td>
                  <td>₹{b.variant ? b.variant.price : 'N/A'}</td>
                  <td className="text-warning fw-bold">₹{b.totalBill}</td>
                  <td>
                    <span className={`badge ${
                      b.status === 'Pending' ? 'bg-warning text-dark' :
                      b.status === 'Approved' ? 'bg-info text-dark' :
                      b.status === 'Confirmed' ? 'bg-success' : 'bg-danger'
                    }`}>{b.status}</span>
                  </td>
                  <td>
                    <span className={`badge ${b.paymentStatus === 'Paid' ? 'bg-success' : 'bg-danger'}`}>
                      {b.paymentStatus}
                    </span>
                  </td>
                  <td className="fw-bold text-info">
                    {b.vehicle ? b.vehicle.registrationNumber : (b.status === 'Pending' ? 'Awaiting Approval' : 'N/A')}
                  </td>
                  <td>
                    {b.status === 'Approved' && b.paymentStatus === 'Pending' && (
                      <button 
                        className="btn btn-sm btn-warning text-dark fw-bold px-3 animate-pulse"
                        onClick={() => handlePayClick(b)}
                      >
                        <i className="bi bi-wallet2"></i> Pay Now
                      </button>
                    )}
                    {b.status === 'Pending' && (
                      <span className="text-muted small">Awaiting Admin Approval</span>
                    )}
                    {b.status === 'Confirmed' && (
                      <span className="text-success small fw-bold"><i className="bi bi-check-circle-fill"></i> Booking Active</span>
                    )}
                    {b.status === 'Rejected' && (
                      <span className="text-danger small fw-bold">Rejected</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MyBookings;
