import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api';

const ViewVehicle = () => {
  const { variantId } = useParams();
  const [variant, setVariant] = useState(null);
  const [vehicles, setVehicles] = useState([]);
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchVariantDetails();
    fetchVehicles();
  }, [variantId]);

  const fetchVariantDetails = async () => {
    try {
      const response = await api.get(`/api/car/variant/${variantId}`);
      setVariant(response.data);
    } catch (err) {
      setError('Failed to fetch variant details.');
    }
  };

  const fetchVehicles = async () => {
    try {
      const response = await api.get(`/api/car/vehicle/variant/${variantId}`);
      setVehicles(response.data);
    } catch (err) {
      setError('Failed to fetch vehicle list.');
    }
  };

  const handleAddVehicle = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!registrationNumber.trim()) {
      setError('Registration number is required!');
      return;
    }

    setLoading(true);
    try {
      const response = await api.post('/api/car/vehicle/add', {
        variantId,
        registrationNumber: registrationNumber.toUpperCase().trim()
      });

      if (response.data.success) {
        setSuccess('Vehicle added successfully!');
        setRegistrationNumber('');
        fetchVehicles();
      } else {
        setError(response.data.message || 'Failed to add vehicle.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error adding vehicle. Check for duplicate registration number.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteVehicle = async (id) => {
    if (!window.confirm('Are you sure you want to delete this vehicle?')) return;
    try {
      const response = await api.delete(`/api/car/vehicle/delete/${id}`);
      if (response.data.success) {
        setSuccess('Vehicle deleted successfully!');
        fetchVehicles();
      } else {
        setError(response.data.message || 'Failed to delete vehicle.');
      }
    } catch (err) {
      setError('Error deleting vehicle.');
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      const response = await api.put(`/api/car/vehicle/${id}/status?status=${status}`);
      if (response.data.success) {
        setSuccess('Vehicle status updated!');
        fetchVehicles();
      } else {
        setError(response.data.message || 'Failed to update status.');
      }
    } catch (err) {
      setError('Error updating vehicle status.');
    }
  };

  return (
    <div className="container fade-in my-4">
      <Link to="/all-variants" className="btn btn-outline-secondary mb-4">
        <i className="bi bi-arrow-left"></i> Back to Variants
      </Link>

      {error && <div className="alert alert-danger py-2">{error}</div>}
      {success && <div className="alert alert-success py-2">{success}</div>}

      {variant && (
        <div className="custom-card mb-4 bg-dark">
          <div className="row g-0">
            <div className="col-md-4">
              {variant.image ? (
                <img 
                  src={variant.image} 
                  alt={variant.name} 
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                />
              ) : (
                <div className="h-100 d-flex align-items-center justify-content-center bg-secondary text-white py-5">
                  No Image Available
                </div>
              )}
            </div>
            <div className="col-md-8">
              <div className="card-body p-4">
                <h3 className="text-warning card-title">{variant.company.name} {variant.name}</h3>
                <p className="card-text text-muted">{variant.description}</p>
                <hr className="bg-secondary" />
                <div className="row">
                  <div className="col-6 mb-2"><strong>Model:</strong> {variant.model} ({variant.year})</div>
                  <div className="col-6 mb-2"><strong>Fuel Type:</strong> {variant.fuelType}</div>
                  <div className="col-6 mb-2"><strong>Seat Capacity:</strong> {variant.seatCapacity} Seats</div>
                  <div className="col-6 mb-2"><strong>Air Conditioner (AC):</strong> {variant.isAc}</div>
                  <div className="col-12 mt-2">
                    <span className="fs-5 text-warning fw-bold">Price per day: ₹{variant.price}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Registration number entry input */}
      <div className="custom-card mb-4 p-4 bg-dark">
        <h5 className="text-warning mb-3"><i className="bi bi-plus-circle me-2"></i>Register New Vehicle</h5>
        <form onSubmit={handleAddVehicle} className="row g-3 align-items-end">
          <div className="col-md-8">
            <label className="form-label">Vehicle Registration Number</label>
            <input 
              type="text" 
              className="form-control" 
              placeholder="e.g. MH12AB1234"
              value={registrationNumber}
              onChange={(e) => setRegistrationNumber(e.target.value)}
              required
            />
          </div>
          <div className="col-md-4">
            <button 
              type="submit" 
              className="btn btn-orange w-100 py-2 fw-bold"
              disabled={loading}
            >
              {loading ? 'Registering...' : 'Add Vehicle'}
            </button>
          </div>
        </form>
      </div>

      {/* List of vehicles per registration number */}
      <div className="custom-card p-4 bg-dark">
        <h5 className="text-warning mb-3"><i className="bi bi-grid-fill me-2"></i>All Vehicles in Registration Number</h5>
        <div className="table-responsive">
          <table className="table table-custom table-dark table-hover mb-0 text-center">
            <thead>
              <tr>
                <th>Vehicle ID</th>
                <th>Vehicle Registration Number</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {vehicles.length === 0 ? (
                <tr>
                  <td colSpan="4" className="py-3 text-muted">No vehicles registered for this variant. Register one above!</td>
                </tr>
              ) : (
                vehicles.map(vh => (
                  <tr key={vh.id}>
                    <td>{vh.id}</td>
                    <td className="fw-bold text-white">{vh.registrationNumber}</td>
                    <td>
                      <select 
                        className={`form-select form-select-sm d-inline-block w-auto fw-bold text-center ${
                          vh.status === 'Available' ? 'text-success' : 
                          vh.status === 'Booked' ? 'text-warning' : 'text-danger'
                        }`}
                        style={{ backgroundColor: '#252525' }}
                        value={vh.status}
                        onChange={(e) => handleStatusChange(vh.id, e.target.value)}
                      >
                        <option value="Available" className="text-success">Available</option>
                        <option value="Booked" className="text-warning">Booked</option>
                        <option value="Under Maintenance" className="text-danger">Under Maintenance</option>
                      </select>
                    </td>
                    <td>
                      <button 
                        className="btn btn-sm btn-danger fw-bold"
                        onClick={() => handleDeleteVehicle(vh.id)}
                      >
                        <i className="bi bi-trash-fill"></i> Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ViewVehicle;
