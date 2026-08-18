import React, { useState, useEffect } from 'react';
import api from '../api';

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      const response = await api.get('/api/user/customer/all');
      setCustomers(response.data);
    } catch (err) {
      setError('Failed to fetch customers list.');
    }
  };

  return (
    <div className="container-fluid px-4 fade-in">
      <h2 className="mb-4 text-warning"><i className="bi bi-people-fill me-2"></i>Registered Customers</h2>

      {error && <div className="alert alert-danger py-2">{error}</div>}

      <div className="table-responsive shadow border rounded bg-dark">
        <table className="table table-custom table-dark table-hover mb-0 text-center">
          <thead>
            <tr>
              <th>Customer ID</th>
              <th>First Name</th>
              <th>Last Name</th>
              <th>Email Id</th>
              <th>Contact No</th>
              <th>Street</th>
              <th>City</th>
              <th>Pincode</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {customers.length === 0 ? (
              <tr>
                <td colSpan="9" className="py-4 text-muted">No registered customers found in the system.</td>
              </tr>
            ) : (
              customers.map(c => (
                <tr key={c.id}>
                  <td>{c.id}</td>
                  <td className="fw-bold text-white">{c.firstName}</td>
                  <td className="fw-bold text-white">{c.lastName}</td>
                  <td>{c.emailId}</td>
                  <td>{c.contactNo}</td>
                  <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={c.street}>
                    {c.street}
                  </td>
                  <td>{c.city}</td>
                  <td>{c.pincode}</td>
                  <td>
                    <span className="badge bg-success">{c.status}</span>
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

export default Customers;
