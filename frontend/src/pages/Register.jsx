import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';

const Register = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    emailId: '',
    password: '',
    contactNo: '',
    street: '',
    city: '',
    pincode: '',
    role: 'customer' // default to customer
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await api.post('/api/user/register', formData);
      if (response.data.success) {
        setSuccess('Registration successful! Redirecting to login...');
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      } else {
        setError(response.data.message || 'Registration failed.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Server error.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container d-flex justify-content-center align-items-center my-4" style={{ minHeight: '80vh' }}>
      <div className="custom-card fade-in" style={{ width: '800px' }}>
        <div className="custom-card-header bg-warning text-dark text-uppercase py-3">
          Register Here!!!
        </div>
        <div className="card-body p-4 bg-dark">
          {error && <div className="alert alert-danger py-2">{error}</div>}
          {success && <div className="alert alert-success py-2">{success}</div>}
          
          <form onSubmit={handleRegister}>
            <div className="row">
              {/* Column 1 */}
              <div className="col-md-6 mb-3">
                <label className="form-label">First Name</label>
                <input 
                  type="text" 
                  name="firstName"
                  className="form-control" 
                  value={formData.firstName}
                  onChange={handleChange}
                  required
                />
              </div>
              
              {/* Column 2 */}
              <div className="col-md-6 mb-3">
                <label className="form-label">Last Name</label>
                <input 
                  type="text" 
                  name="lastName"
                  className="form-control" 
                  value={formData.lastName}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label">Email Id</label>
                <input 
                  type="email" 
                  name="emailId"
                  className="form-control" 
                  value={formData.emailId}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">Password</label>
                <input 
                  type="password" 
                  name="password"
                  className="form-control" 
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label">Contact No</label>
                <input 
                  type="text" 
                  name="contactNo"
                  className="form-control" 
                  value={formData.contactNo}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">Street</label>
                <textarea 
                  name="street"
                  rows="1"
                  className="form-control" 
                  value={formData.street}
                  onChange={handleChange}
                  required
                ></textarea>
              </div>
            </div>

            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label">City</label>
                <input 
                  type="text" 
                  name="city"
                  className="form-control" 
                  value={formData.city}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">Pincode</label>
                <input 
                  type="text" 
                  name="pincode"
                  className="form-control" 
                  value={formData.pincode}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="text-center mt-4">
              <button 
                type="submit" 
                className="btn btn-orange px-5"
                disabled={loading}
              >
                {loading ? 'Registering...' : 'Register User'}
              </button>
            </div>
            
            <div className="text-center mt-3">
              <span className="text-muted">Already registered? </span>
              <Link to="/login" className="text-warning text-decoration-none fw-bold">Login Here</Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;
