import React, { useState, useContext, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import UserContext from '../context/UserContext';
import { notyf } from '../App';

const API_URL = process.env.REACT_APP_API_BASE_URL;

const CreateBlog = () => {
   const { user } = useContext(UserContext);
   const navigate = useNavigate();
   
   const [formData, setFormData] = useState({
      title: '',
      content: ''
   });
   const [loading, setLoading] = useState(false);
   const [errors, setErrors] = useState([]);

   // Redirect if not logged in
   useEffect(() => {
      if (!user.id) {
         notyf.error('Please log in to create a blog post');
         navigate('/login');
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

      if (!formData.title.trim()) {
         newErrors.push('Title is required');
      } else if (formData.title.length > 200) {
         newErrors.push('Title cannot exceed 200 characters');
      }

      if (!formData.content.trim()) {
         newErrors.push('Content is required');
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
         const response = await fetch(`${API_URL}/blogs`, {
            method: 'POST',
            headers: {
               'Content-Type': 'application/json',
               'Authorization': `Bearer ${user.token}`
            },
            body: JSON.stringify({
               title: formData.title.trim(),
               content: formData.content.trim()
            })
         });

         const data = await response.json();

         if (data.success) {
            notyf.success('Blog post created successfully!');
            navigate(`/blog/${data.blog._id}`);
         } else {
            if (data.errors) {
               setErrors(data.errors);
            } else {
               setErrors([data.message || 'Failed to create blog post']);
            }
         }
      } catch (error) {
         setErrors(['Network error. Please try again.']);
         console.error('Create blog error:', error);
      } finally {
         setLoading(false);
      }
   };

   const handleCancel = () => {
      navigate('/');
   };

   if (!user.id) {
      return null; // Will redirect in useEffect
   }

   return (
      <Container className="py-5">
         <Row className="justify-content-center">
            <Col lg={8}>
               <Card className="custom-card fade-in">
                  <Card.Body className="p-4">
                     <div className="text-center mb-4">
                        <i className="bi bi-plus-circle display-4 text-primary"></i>
                        <h2 className="mt-3 fw-semibold">Create New Blog Post</h2>
                        <p className="text-muted">Share your thoughts with the world</p>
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
                        <Form.Group className="mb-4">
                           <Form.Label className="fw-semibold h5">
                              <i className="bi bi-card-heading me-2"></i>
                              Blog Title
                           </Form.Label>
                           <Form.Control
                              type="text"
                              name="title"
                              value={formData.title}
                              onChange={handleChange}
                              placeholder="Enter an engaging title for your blog post"
                              className="form-control-custom"
                              style={{ fontSize: '1.1rem', padding: '15px' }}
                              required
                           />
                           <Form.Text className="text-muted">
                              {formData.title.length}/200 characters
                           </Form.Text>
                        </Form.Group>

                        <Form.Group className="mb-4">
                           <Form.Label className="fw-semibold h5">
                              <i className="bi bi-card-text me-2"></i>
                              Content
                           </Form.Label>
                           <Form.Control
                              as="textarea"
                              rows={12}
                              name="content"
                              value={formData.content}
                              onChange={handleChange}
                              placeholder="Write your blog content here... Feel free to share your story, insights, or ideas."
                              className="form-control-custom"
                              style={{ fontSize: '16px', lineHeight: '1.6' }}
                              required
                           />
                           <Form.Text className="text-muted">
                              Write as much as you'd like. Your content will be displayed exactly as you type it.
                           </Form.Text>
                        </Form.Group>

                        <div className="d-flex gap-3 justify-content-end">
                           <Button
                              variant="outline-secondary"
                              onClick={handleCancel}
                              disabled={loading}
                              className="px-4"
                           >
                              <i className="bi bi-x-circle me-2"></i>
                              Cancel
                           </Button>
                           <Button
                              type="submit"
                              className="btn-custom-primary px-4"
                              disabled={loading}
                           >
                              {loading ? (
                                 <>
                                    <span className="loading-spinner me-2"></span>
                                    Publishing...
                                 </>
                              ) : (
                                 <>
                                    <i className="bi bi-send me-2"></i>
                                    Publish Post
                                 </>
                              )}
                           </Button>
                        </div>
                     </Form>
                  </Card.Body>
               </Card>
            </Col>
         </Row>
      </Container>
   );
};

export default CreateBlog;
