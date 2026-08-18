import React, { useState, useEffect } from 'react';
import api from '../api';

const Bookings = () => {
  const [bookings, setBookings] = useState([]);
  const [availableVehicles, setAvailableVehicles] = useState([]);
  const [approvingBookingId, setApprovingBookingId] = useState(null); // when not null, shows assign modal
  const [selectedVehicleId, setSelectedVehicleId] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const response = await api.get('/api/booking/all');
      setBookings(response.data);
    } catch (err) {
      setError('Failed to fetch bookings list.');
    }
  };

  const handleApproveClick = async (bookingId, variantId) => {
    setError('');
    setSuccess('');
    try {
      const response = await api.get(`/api/car/vehicle/variant/${variantId}/available`);
      setAvailableVehicles(response.data);
      setApprovingBookingId(bookingId);
      
      if (response.data.length > 0) {
        setSelectedVehicleId(response.data[0].id.toString());
      } else {
        setSelectedVehicleId('');
      }
    } catch (err) {
      setError('Failed to load available vehicles for this variant.');
    }
  };

  const submitApproval = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!selectedVehicleId) {
      setError('Please select/register a vehicle first to approve!');
      return;
    }

    setLoading(true);
    try {
      const response = await api.put('/api/booking/approve', {
        bookingId: approvingBookingId,
        vehicleId: selectedVehicleId
      });

      if (response.data.success) {
        setSuccess('Booking approved and vehicle assigned!');
        setApprovingBookingId(null);
        fetchBookings();
      } else {
        setError(response.data.message || 'Failed to approve booking.');
      }
    } catch (err) {
      setError('Error approving booking request.');
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async (bookingId) => {
    if (!window.confirm('Are you sure you want to reject this booking request?')) return;
    setError('');
    setSuccess('');

    try {
      const response = await api.put(`/api/booking/reject/${bookingId}`);
      if (response.data.success) {
        setSuccess('Booking rejected successfully!');
        fetchBookings();
      } else {
        setError(response.data.message || 'Failed to reject booking.');
      }
    } catch (err) {
      setError('Error rejecting booking request.');
    }
  };

  return (
    <div className="container-fluid px-4 fade-in">
      <h2 className="mb-4 text-warning"><i className="bi bi-journal-bookmark-fill me-2"></i>Car Bookings Management</h2>

      {error && <div className="alert alert-danger py-2">{error}</div>}
      {success && <div className="alert alert-success py-2">{success}</div>}

      {/* Vehicle Assignment overlay */}
      {approvingBookingId && (
        <div className="custom-card mb-4 border-warning bg-dark p-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="text-warning"><i className="bi bi-shield-check me-2"></i>Assign Car & Approve Booking</h5>
            <button className="btn btn-close btn-close-white" onClick={() => setApprovingBookingId(null)}></button>
          </div>
          <form onSubmit={submitApproval} className="row g-3 align-items-end">
            <div className="col-md-8">
              <label className="form-label">Select Available Car Registration Number</label>
              {availableVehicles.length === 0 ? (
                <div className="text-danger small mt-2">
                  No available cars found for this variant! Go to <strong>All Variants</strong> &rarr; <strong>View Vehicle</strong> to add available cars first.
                </div>
              ) : (
                <select 
                  className="form-select"
                  value={selectedVehicleId}
                  onChange={(e) => setSelectedVehicleId(e.target.value)}
                  required
                >
                  {availableVehicles.map(vh => (
                    <option key={vh.id} value={vh.id}>{vh.registrationNumber}</option>
                  ))}
                </select>
              )}
            </div>
            <div className="col-md-4">
              <div className="d-flex gap-2">
                <button type="button" className="btn btn-secondary w-50" onClick={() => setApprovingBookingId(null)}>Cancel</button>
                <button 
                  type="submit" 
                  className="btn btn-orange w-50"
                  disabled={loading || availableVehicles.length === 0}
                >
                  {loading ? 'Approving...' : 'Approve'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Bookings table */}
      <div className="table-responsive shadow border rounded">
        <table className="table table-custom table-dark table-hover mb-0 text-center">
          <thead>
            <tr>
              <th>Booking ID</th>
              <th>Customer Name</th>
              <th>Contact No</th>
              <th>Car Variant</th>
              <th>Start Date</th>
              <th>End Date</th>
              <th>Total Days</th>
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
                <td colSpan="12" className="py-4 text-muted">No booking requests submitted yet.</td>
              </tr>
            ) : (
              bookings.map(b => (
                <tr key={b.id}>
                  <td>{b.id}</td>
                  <td className="fw-bold text-white">
                    {b.customer ? `${b.customer.firstName} ${b.customer.lastName}` : `ID: ${b.customerId}`}
                  </td>
                  <td>{b.customer ? b.customer.contactNo : 'N/A'}</td>
                  <td>
                    {b.variant ? `${b.variant.company.name} ${b.variant.name}` : `ID: ${b.variantId}`}
                  </td>
                  <td>{b.startDate}</td>
                  <td>{b.endDate}</td>
                  <td>{b.totalDays}</td>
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
                    {b.vehicle ? b.vehicle.registrationNumber : (b.status === 'Pending' ? 'Awaiting Assignment' : 'N/A')}
                  </td>
                  <td>
                    {b.status === 'Pending' && (
                      <div className="d-flex gap-2 justify-content-center">
                        <button 
                          className="btn btn-sm btn-success fw-bold"
                          onClick={() => handleApproveClick(b.id, b.variantId)}
                        >
                          Approve
                        </button>
                        <button 
                          className="btn btn-sm btn-danger fw-bold"
                          onClick={() => handleReject(b.id)}
                        >
                          Reject
                        </button>
                      </div>
                    )}
                    {b.status === 'Approved' && (
                      <span className="text-muted small">Awaiting Payment</span>
                    )}
                    {b.status === 'Confirmed' && (
                      <span className="text-success small fw-bold"><i className="bi bi-check-circle-fill"></i> Completed</span>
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

export default Bookings;
