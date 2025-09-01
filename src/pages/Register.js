import React, { useState, useContext, useEffect } from 'react';
import { Form, Button, Container, Row, Col, Card, Alert } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';

import { notyf } from '../App';
import UserContext from '../context/UserContext';

const API_URL = process.env.REACT_APP_API_BASE_URL;

const Register = () => {
   const { user } = useContext(UserContext);
   const navigate = useNavigate();
   
   const [formData, setFormData] = useState({
      username: '',
      email: '',
      password: '',
      confirmPassword: ''
   });
   const [loading, setLoading] = useState(false);
   const [errors, setErrors] = useState([]);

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
      setErrors([]);
   };

   const validateForm = () => {
      const newErrors = [];

      if (formData.username.length < 3) {
         newErrors.push('Username must be at least 3 characters long');
      }

      if (formData.password.length < 6) {
         newErrors.push('Password must be at least 6 characters long');
      }

      if (formData.password !== formData.confirmPassword) {
         newErrors.push('Passwords do not match');
      }

      const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
      if (!emailRegex.test(formData.email)) {
         newErrors.push('Please enter a valid email address');
      }

      return newErrors;
   };

   const handleSubmit = async (e) => {
      e.preventDefault();
      
      const validationErrors = validateForm();
      if (validationErrors.length > 0) {
         setErrors(validationErrors);
         return;
      }

      setLoading(true);
      setErrors([]);

      try {
         const response = await fetch(`${API_URL}/users/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
               username: formData.username,
               email: formData.email,
               password: formData.password
            })
         });

         const data = await response.json();

         if (data.success) {
            notyf.success('Registration successful! Please log in.');
            navigate('/login');
         } else {
            if (data.errors) {
               setErrors(data.errors);
            } else {
               setErrors([data.message || 'Registration failed']);
            }
         }
      } catch (error) {
         setErrors(['Network error. Please try again.']);
         console.error('Registration error:', error);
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
                        <i className="bi bi-person-plus display-4 text-primary"></i>
                        <h2 className="mt-3 fw-semibold">Create Account</h2>
                        <p className="text-muted">Join our community of writers</p>
                     </div>

                     {errors.length > 0 && (
                        <Alert variant="danger">
                           <i className="bi bi-exclamation-triangle me-2"></i>
                           <ul className="mb-0">
                              {errors.map((error, index) => (
                                 <li key={index}>{error}</li>
                              ))}
                           </ul>
                        </Alert>
                     )}

                     <Form onSubmit={handleSubmit}>
                        <Form.Group className="mb-3">
                           <Form.Label className="fw-semibold">
                              <i className="bi bi-person me-2"></i>Username
                           </Form.Label>
                           <Form.Control
                              type="text"
                              name="username"
                              value={formData.username}
                              onChange={handleChange}
                              placeholder="Choose a username"
                              className="form-control-custom"
                              required
                           />
                        </Form.Group>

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

                        <Form.Group className="mb-3">
                           <Form.Label className="fw-semibold">
                              <i className="bi bi-lock me-2"></i>Password
                           </Form.Label>
                           <Form.Control
                              type="password"
                              name="password"
                              value={formData.password}
                              onChange={handleChange}
                              placeholder="Create a password"
                              className="form-control-custom"
                              required
                           />
                        </Form.Group>

                        <Form.Group className="mb-4">
                           <Form.Label className="fw-semibold">
                              <i className="bi bi-lock-fill me-2"></i>Confirm Password
                           </Form.Label>
                           <Form.Control
                              type="password"
                              name="confirmPassword"
                              value={formData.confirmPassword}
                              onChange={handleChange}
                              placeholder="Confirm your password"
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
                                 Creating account...
                              </>
                           ) : (
                              <>
                                 <i className="bi bi-person-plus me-2"></i>
                                 Create Account
                              </>
                           )}
                        </Button>
                     </Form>

                     <div className="text-center">
                        <p className="text-muted mb-0">
                           Already have an account?{' '}
                           <Link to="/login" className="text-primary fw-semibold text-decoration-none">
                              Sign in here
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

export default Register;