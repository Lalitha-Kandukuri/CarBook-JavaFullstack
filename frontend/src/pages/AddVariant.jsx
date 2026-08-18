import React, { useState, useEffect } from 'react';
import api from '../api';

const AddVariant = () => {
  const [companies, setCompanies] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    companyId: '',
    description: '',
    fuelType: 'Petrol',
    seatCapacity: '',
    model: '',
    year: new Date().getFullYear(),
    isAc: 'Yes',
    price: '',
    image: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    try {
      const response = await api.get('/api/car/company/all');
      setCompanies(response.data);
      if (response.data.length > 0) {
        setFormData(prev => ({ ...prev, companyId: response.data[0].id.toString() }));
      }
    } catch (err) {
      setError('Failed to fetch companies. Make sure backend is running.');
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({
          ...prev,
          image: reader.result // base64 string
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    if (!formData.companyId) {
      setError('Please select a company!');
      return;
    }

    setLoading(true);
    try {
      const response = await api.post('/api/car/variant/add', formData);
      if (response.data.success) {
        setSuccess('Variant added successfully!');
        setFormData({
          name: '',
          companyId: companies[0]?.id.toString() || '',
          description: '',
          fuelType: 'Petrol',
          seatCapacity: '',
          model: '',
          year: new Date().getFullYear(),
          isAc: 'Yes',
          price: '',
          image: ''
        });
        // Clear file input
        const fileInput = document.getElementById('imageFile');
        if (fileInput) fileInput.value = '';
      } else {
        setError(response.data.message || 'Failed to add variant.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Server error. Failed to add variant.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container d-flex justify-content-center align-items-center my-4" style={{ minHeight: '80vh' }}>
      <div className="custom-card fade-in" style={{ width: '750px' }}>
        <div className="custom-card-header bg-warning text-dark text-uppercase py-3">
          Add Variant
        </div>
        <div className="card-body p-4 bg-dark">
          {error && <div className="alert alert-danger py-2">{error}</div>}
          {success && <div className="alert alert-success py-2">{success}</div>}

          <form onSubmit={handleSubmit}>
            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label">Variant Name</label>
                <input 
                  type="text" 
                  name="name"
                  className="form-control" 
                  placeholder="e.g. Nexon"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">Company</label>
                <select 
                  name="companyId"
                  className="form-select" 
                  value={formData.companyId}
                  onChange={handleChange}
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
                placeholder="Enter variant description"
                rows="3"
                value={formData.description}
                onChange={handleChange}
                required
              ></textarea>
            </div>

            <div className="row">
              <div className="col-md-4 mb-3">
                <label className="form-label">Fuel Type</label>
                <select 
                  name="fuelType"
                  className="form-select" 
                  value={formData.fuelType}
                  onChange={handleChange}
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
                  placeholder="e.g. 5"
                  value={formData.seatCapacity}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-4 mb-3">
                <label className="form-label">Model Name / Sub-model</label>
                <input 
                  type="text" 
                  name="model"
                  className="form-control" 
                  placeholder="e.g. XZ+"
                  value={formData.model}
                  onChange={handleChange}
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
                  value={formData.year}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-4 mb-3">
                <label className="form-label">Is AC Available?</label>
                <select 
                  name="isAc"
                  className="form-select" 
                  value={formData.isAc}
                  onChange={handleChange}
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
                  placeholder="Price in INR"
                  value={formData.price}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="mb-4">
              <label className="form-label">Car Image</label>
              <input 
                type="file" 
                id="imageFile"
                className="form-control"
                accept="image/*"
                onChange={handleFileChange}
                required
              />
            </div>

            <div className="text-center">
              <button 
                type="submit" 
                className="btn btn-orange px-5"
                disabled={loading}
              >
                {loading ? 'Submitting...' : 'Add Variant'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddVariant;
