import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';

const Login = () => {
  const [role, setRole] = useState('');
  const [emailId, setEmailId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!role) {
      setError('Please select a user role!');
      return;
    }

    setLoading(true);
    try {
      const response = await api.post('/api/user/login', {
        role,
        emailId,
        password
      });

      if (response.data.success) {
        // Save user to localStorage
        localStorage.setItem('user', JSON.stringify(response.data.user));
        // Redirect based on role
        if (response.data.user.role === 'admin') {
          navigate('/all-variants');
        } else {
          navigate('/');
        }
      } else {
        setError(response.data.message || 'Login failed!');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials or server is offline.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
      <div className="custom-card fade-in" style={{ width: '420px' }}>
        <div className="custom-card-header">
          User Login
        </div>
        <div className="card-body p-4 bg-dark">
          {error && <div className="alert alert-danger py-2">{error}</div>}
          <form onSubmit={handleLogin}>
            <div className="mb-3">
              <label className="form-label">User Role</label>
              <select 
                className="form-select" 
                value={role} 
                onChange={(e) => setRole(e.target.value)}
                required
              >
                <option value="">Select Role</option>
                <option value="customer">Customer</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            <div className="mb-3">
              <label className="form-label">Email Id</label>
              <input 
                type="email" 
                className="form-control" 
                placeholder="Enter email"
                value={emailId}
                onChange={(e) => setEmailId(e.target.value)}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Password</label>
              <input 
                type="password" 
                className="form-control" 
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div className="d-grid mt-4">
              <button 
                type="submit" 
                className="btn btn-orange"
                disabled={loading}
              >
                {loading ? 'Logging in...' : 'Login'}
              </button>
            </div>
            
            <div className="text-center mt-3">
              <span className="text-muted">Don't have an account? </span>
              <Link to="/register" className="text-warning text-decoration-none fw-bold">Register Here</Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
