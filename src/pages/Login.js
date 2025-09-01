import React, { useContext, useState, useEffect } from 'react';
import { Form, Button, Container, Row, Col, Card, Alert } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';

import { notyf } from '../App';
import UserContext from '../context/UserContext';

const API_URL = process.env.REACT_APP_API_BASE_URL;

const Login = () => {
   const { user, setUser } = useContext(UserContext);
   const navigate = useNavigate();
   
   const [formData, setFormData] = useState({
      email: '',
      password: ''
   });
   const [loading, setLoading] = useState(false);
   const [error, setError] = useState('');

   // Redirect if already logged in
   useEffect(() => {
      if (user.id) {
         navigate('/');
      }
   }, [user.id, navigate]);

   const handleChange = (e) => {
      setFormData({
         ...formData,
         [e.target.name]: e.target.value
      });
      setError('');
   };

   const handleSubmit = async (e) => {
      e.preventDefault();
      setLoading(true);
      setError('');

      try {
         const response = await fetch(`${API_URL}/users/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
         });

         const data = await response.json();

         if (data.success) {
            localStorage.setItem('token', data.access);
            setUser({
               id: data.user.id,
               isAdmin: data.user.isAdmin,
               token: data.access
            });
            notyf.success('Login successful!');
            navigate('/');
         } else {
            setError(data.message || 'Login failed');
         }
      } catch (error) {
         setError('Network error. Please try again.');
         console.error('Login error:', error);
      } finally {
         setLoading(false);
      }
   };

   return (
      <Container className="py-5">
         <Row className="justify-content-center">
            <Col md={6} lg={5}>
               <Card className="custom-card fade-in">
                  <Card.Body className="p-4">
                     <div className="text-center mb-4">
                        <i className="bi bi-box-arrow-in-right display-4 text-primary"></i>
                        <h2 className="mt-3 fw-semibold">Welcome Back</h2>
                        <p className="text-muted">Sign in to your account</p>
                     </div>

                     {error && (
                        <Alert variant="danger" className="d-flex align-items-center">
                           <i className="bi bi-exclamation-triangle me-2"></i>
                           {error}
                        </Alert>
                     )}

                     <Form onSubmit={handleSubmit}>
                        <Form.Group className="mb-3">
                           <Form.Label className="fw-semibold">
                              <i className="bi bi-envelope me-2"></i>Email Address
                           </Form.Label>
                           <Form.Control
                              type="email"
                              name="email"
                              value={formData.email}
                              onChange={handleChange}
                              placeholder="Enter your email"
                              className="form-control-custom"
                              required
                           />
                        </Form.Group>

                        <Form.Group className="mb-4">
                           <Form.Label className="fw-semibold">
                              <i className="bi bi-lock me-2"></i>Password
                           </Form.Label>
                           <Form.Control
                              type="password"
                              name="password"
                              value={formData.password}
                              onChange={handleChange}
                              placeholder="Enter your password"
                              className="form-control-custom"
                              required
                           />
                        </Form.Group>

                        <Button
                           type="submit"
                           className="btn-custom-primary w-100 py-2 mb-3"
                           disabled={loading}
                        >
                           {loading ? (
                              <>
                                 <span className="loading-spinner me-2"></span>
                                 Signing in...
                              </>
                           ) : (
                              <>
                                 <i className="bi bi-box-arrow-in-right me-2"></i>
                                 Sign In
                              </>
                           )}
                        </Button>
                     </Form>

                     <div className="text-center">
                        <p className="text-muted mb-0">
                           Don't have an account?{' '}
                           <Link to="/register" className="text-primary fw-semibold text-decoration-none">
                              Create one here
                           </Link>
                        </p>
                     </div>
                  </Card.Body>
               </Card>
            </Col>
         </Row>
      </Container>
   );
};

export default Login;