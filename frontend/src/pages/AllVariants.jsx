import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

const AllVariants = () => {
  const [variants, setVariants] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [editingVariant, setEditingVariant] = useState(null); // when null, edit card is hidden
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchVariants();
    fetchCompanies();
  }, []);

  const fetchVariants = async () => {
    try {
      const response = await api.get('/api/car/variant/all');
      setVariants(response.data);
    } catch (err) {
      setError('Failed to fetch variants.');
    }
  };

  const fetchCompanies = async () => {
    try {
      const response = await api.get('/api/car/company/all');
      setCompanies(response.data);
    } catch (err) {
      setError('Failed to fetch companies.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this variant and all its vehicles?')) return;
    try {
      const response = await api.delete(`/api/car/variant/delete/${id}`);
      if (response.data.success) {
        setSuccess('Variant deleted successfully!');
        fetchVariants();
      } else {
        setError(response.data.message || 'Failed to delete variant.');
      }
    } catch (err) {
      setError('Error deleting variant.');
    }
  };

  const handleEditClick = (variant) => {
    setEditingVariant({
      id: variant.id,
      name: variant.name,
      companyId: variant.company.id.toString(),
      description: variant.description,
      fuelType: variant.fuelType,
      seatCapacity: variant.seatCapacity,
      model: variant.model,
      year: variant.year,
      isAc: variant.isAc,
      price: variant.price,
      image: '' // default empty unless uploaded
    });
  };

  const handleEditChange = (e) => {
    setEditingVariant({
      ...editingVariant,
      [e.target.name]: e.target.value
    });
  };

  const handleEditFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditingVariant(prev => ({
          ...prev,
          image: reader.result
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await api.put('/api/car/variant/update', editingVariant);
      if (response.data.success) {
        setSuccess('Variant updated successfully!');
        setEditingVariant(null);
        fetchVariants();
      } else {
        setError(response.data.message || 'Failed to update variant.');
      }
    } catch (err) {
      setError('Error updating variant.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-fluid px-4 fade-in">
      <h2 className="mb-4 text-warning"><i className="bi bi-list-stars me-2"></i>All Car Variants</h2>
      
      {error && <div className="alert alert-danger py-2">{error}</div>}
      {success && <div className="alert alert-success py-2">{success}</div>}

      {/* Editing Form Overlay */}
      {editingVariant && (
        <div className="custom-card mb-4 border-warning">
          <div className="custom-card-header bg-warning text-dark d-flex justify-content-between align-items-center">
            <span>Update Variant: {editingVariant.name}</span>
            <button className="btn btn-close btn-close-white" onClick={() => setEditingVariant(null)}></button>
          </div>
          <div className="card-body bg-dark p-4">
            <form onSubmit={handleUpdateSubmit}>
              <div className="row">
                <div className="col-md-6 mb-3">
                  <label className="form-label">Variant Name</label>
                  <input 
                    type="text" 
                    name="name"
                    className="form-control" 
                    value={editingVariant.name}
                    onChange={handleEditChange}
                    required
                  />
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label">Company</label>
                  <select 
                    name="companyId"
                    className="form-select" 
                    value={editingVariant.companyId}
                    onChange={handleEditChange}
                    required
                  >
                    {companies.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label">Description</label>
                <textarea 
                  name="description"
                  className="form-control" 
                  rows="2"
                  value={editingVariant.description}
                  onChange={handleEditChange}
                  required
                ></textarea>
              </div>

              <div className="row">
                <div className="col-md-4 mb-3">
                  <label className="form-label">Fuel Type</label>
                  <select 
                    name="fuelType"
                    className="form-select" 
                    value={editingVariant.fuelType}
                    onChange={handleEditChange}
                  >
                    <option value="Petrol">Petrol</option>
                    <option value="Diesel">Diesel</option>
                    <option value="CNG">CNG</option>
                    <option value="Electric">Electric</option>
                  </select>
                </div>
                <div className="col-md-4 mb-3">
                  <label className="form-label">Seat Capacity</label>
                  <input 
                    type="number" 
                    name="seatCapacity"
                    className="form-control" 
                    value={editingVariant.seatCapacity}
                    onChange={handleEditChange}
                    required
                  />
                </div>
                <div className="col-md-4 mb-3">
                  <label className="form-label">Model</label>
                  <input 
                    type="text" 
                    name="model"
                    className="form-control" 
                    value={editingVariant.model}
                    onChange={handleEditChange}
                    required
                  />
                </div>
              </div>

              <div className="row">
                <div className="col-md-4 mb-3">
                  <label className="form-label">Year</label>
                  <input 
                    type="number" 
                    name="year"
                    className="form-control" 
                    value={editingVariant.year}
                    onChange={handleEditChange}
                    required
                  />
                </div>
                <div className="col-md-4 mb-3">
                  <label className="form-label">Is AC Available?</label>
                  <select 
                    name="isAc"
                    className="form-select" 
                    value={editingVariant.isAc}
                    onChange={handleEditChange}
                  >
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                </div>
                <div className="col-md-4 mb-3">
                  <label className="form-label">Price (per day)</label>
                  <input 
                    type="number" 
                    name="price"
                    className="form-control" 
                    value={editingVariant.price}
                    onChange={handleEditChange}
                    required
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="form-label">Car Image (Optional, leave blank to keep original)</label>
                <input 
                  type="file" 
                  className="form-control"
                  accept="image/*"
                  onChange={handleEditFileChange}
                />
              </div>

              <div className="d-flex gap-2 justify-content-end">
                <button type="button" className="btn btn-secondary" onClick={() => setEditingVariant(null)}>Cancel</button>
                <button type="submit" className="btn btn-orange" disabled={loading}>
                  {loading ? 'Updating...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Variants Table */}
      <div className="table-responsive shadow border rounded">
        <table className="table table-custom table-dark table-hover mb-0 text-center">
          <thead>
            <tr>
              <th>Image</th>
              <th>Name</th>
              <th>Company</th>
              <th>Description</th>
              <th>Fuel Type</th>
              <th>Seats</th>
              <th>Model</th>
              <th>Year</th>
              <th>Is AC</th>
              <th>Price/Day</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {variants.length === 0 ? (
              <tr>
                <td colSpan="11" className="py-4 text-muted">No variants available. Add some first!</td>
              </tr>
            ) : (
              variants.map(v => (
                <tr key={v.id}>
                  <td>
                    {v.image ? (
                      <img 
                        src={v.image} 
                        alt={v.name} 
                        style={{ width: '80px', height: '50px', objectFit: 'cover', borderRadius: '4px' }} 
                      />
                    ) : (
                      <span className="text-muted">No Image</span>
                    )}
                  </td>
                  <td className="fw-bold text-white">{v.name}</td>
                  <td>{v.company.name}</td>
                  <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={v.description}>
                    {v.description}
                  </td>
                  <td><span className="badge bg-secondary">{v.fuelType}</span></td>
                  <td>{v.seatCapacity}</td>
                  <td>{v.model}</td>
                  <td>{v.year}</td>
                  <td>
                    <span className={`badge ${v.isAc === 'Yes' ? 'bg-success' : 'bg-danger'}`}>{v.isAc}</span>
                  </td>
                  <td className="text-warning fw-bold">₹{v.price}</td>
                  <td>
                    <div className="d-flex gap-2 justify-content-center">
                      <button 
                        className="btn btn-sm btn-info text-dark fw-bold"
                        onClick={() => handleEditClick(v)}
                      >
                        <i className="bi bi-pencil-square"></i> Update
                      </button>
                      <button 
                        className="btn btn-sm btn-danger fw-bold"
                        onClick={() => handleDelete(v.id)}
                      >
                        <i className="bi bi-trash-fill"></i> Delete
                      </button>
                      <button 
                        className="btn btn-sm btn-warning text-dark fw-bold"
                        onClick={() => navigate(`/variant/${v.id}/vehicles`)}
                      >
                        <i className="bi bi-car-front-fill"></i> View Vehicle
                      </button>
                    </div>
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

export default AllVariants;
