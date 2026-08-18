import React, { useState } from 'react';
import api from '../api';

const AddCompany = () => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await api.post('/api/car/company/add', { name, description });
      if (response.data.success) {
        setSuccess('Company added successfully!');
        setName('');
        setDescription('');
      } else {
        setError(response.data.message || 'Failed to add company.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Server error. Failed to add company.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container d-flex justify-content-center align-items-center" style={{ minHeight: '70vh' }}>
      <div className="custom-card fade-in" style={{ width: '500px' }}>
        <div className="custom-card-header bg-warning text-dark text-uppercase py-3">
          Add Company
        </div>
        <div className="card-body p-4 bg-dark">
          {error && <div className="alert alert-danger py-2">{error}</div>}
          {success && <div className="alert alert-success py-2">{success}</div>}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">Company Name</label>
              <input 
                type="text" 
                className="form-control" 
                placeholder="Enter company name (e.g. Tata)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Company Description</label>
              <textarea 
                className="form-control" 
                placeholder="Enter company description"
                rows="4"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              ></textarea>
            </div>

            <div className="d-grid mt-4">
              <button 
                type="submit" 
                className="btn btn-orange"
                disabled={loading}
              >
                {loading ? 'Adding...' : 'Add Company'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddCompany;
