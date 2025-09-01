import React, { useContext, useState, useEffect } from 'react';
import { Container, Row, Col, Button, Card, Badge, Spinner } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import UserContext from '../context/UserContext';

const API_URL = process.env.REACT_APP_API_BASE_URL;

const Home = () => {
   const { user } = useContext(UserContext);
   const [blogs, setBlogs] = useState([]);
   const [loading, setLoading] = useState(true);

   useEffect(() => {
      fetchBlogs();
   }, []);

   const fetchBlogs = async () => {
      try {
         const response = await fetch(`${API_URL}/blogs`);
         const data = await response.json();
         
         if (data.success) {
            setBlogs(data.blogs);
         }
      } catch (error) {
         console.error('Error fetching blogs:', error);
      } finally {
         setLoading(false);
      }
   };

   const formatDate = (dateString) => {
      return new Date(dateString).toLocaleDateString('en-US', {
         year: 'numeric',
         month: 'long',
         day: 'numeric'
      });
   };

   const truncateContent = (content, maxLength = 200) => {
      if (content.length <= maxLength) return content;
      return content.substr(0, maxLength) + '...';
   };

   return (
      <Container className="py-5">
         {/* Hero Section */}
         <Row className="mb-5">
            <Col md={8} className="mx-auto text-center">
               <div className="fade-in">
                  <h1 className="display-4 fw-bold text-primary mb-3">
                     Welcome to BlogSpace
                  </h1>
                  <p className="lead text-muted mb-4">
                     Discover amazing stories, share your thoughts, and connect with writers from around the world.
                  </p>
                  {!user.id && (
                     <div className="d-flex gap-3 justify-content-center">
                        <Button as={Link} to="/register" className="btn-custom-primary">
                           <i className="bi bi-person-plus me-2"></i>
                           Get Started
                        </Button>
                        <Button as={Link} to="/login" variant="outline-primary" className="btn-outline-custom">
                           <i className="bi bi-box-arrow-in-right me-2"></i>
                           Sign In
                        </Button>
                     </div>
                  )}
                  {user.id && (
                     <Button as={Link} to="/create-blog" className="btn-custom-primary">
                        <i className="bi bi-plus-circle me-2"></i>
                        Create Your First Post
                     </Button>
                  )}
               </div>
            </Col>
         </Row>

         {/* Blog Posts Section */}
         <Row>
            <Col lg={8} className="mx-auto">
               <div className="d-flex justify-content-between align-items-center mb-4">
                  <h2 className="h3 fw-semibold">Latest Posts</h2>
                  <Badge bg="secondary" className="fs-6">{blogs.length} posts</Badge>
               </div>

               {loading ? (
                  <div className="text-center py-5">
                     <Spinner animation="border" variant="primary" />
                     <p className="mt-3 text-muted">Loading posts...</p>
                  </div>
               ) : blogs.length === 0 ? (
                  <Card className="text-center py-5 custom-card">
                     <Card.Body>
                        <i className="bi bi-journal-x display-1 text-muted"></i>
                        <h4 className="mt-3">No posts yet</h4>
                        <p className="text-muted">Be the first to share your story!</p>
                        {user.id && (
                           <Button as={Link} to="/create-blog" className="btn-custom-primary mt-3">
                              <i className="bi bi-plus-circle me-2"></i>
                              Create Post
                           </Button>
                        )}
                     </Card.Body>
                  </Card>
               ) : (
                  <div className="slide-up">
                     {blogs.map((blog, index) => (
                        <Card key={blog._id} className="blog-card" style={{ animationDelay: `${index * 0.1}s` }}>
                           <Card.Body>
                              <div className="d-flex justify-content-between align-items-start mb-3">
                                 <div>
                                    <h5 className="blog-title mb-2">
                                       <Link 
                                          to={`/blog/${blog._id}`} 
                                          className="text-decoration-none text-dark"
                                       >
                                          {blog.title}
                                       </Link>
                                    </h5>
                                    <div className="blog-meta">
                                       <i className="bi bi-person-circle me-1"></i>
                                       By <strong>{blog.authorName}</strong>
                                       <span className="mx-2">•</span>
                                       <i className="bi bi-calendar3 me-1"></i>
                                       {formatDate(blog.createdOn)}
                                       <span className="mx-2">•</span>
                                       <i className="bi bi-chat-dots me-1"></i>
                                       {blog.comments.length} comments
                                    </div>
                                 </div>
                              </div>
                              
                              <p className="blog-content">
                                 {truncateContent(blog.content)}
                              </p>
                              
                              <div className="blog-actions">
                                 <Button 
                                    as={Link} 
                                    to={`/blog/${blog._id}`} 
                                    variant="primary" 
                                    size="sm"
                                    className="btn-custom-primary"
                                 >
                                    <i className="bi bi-book me-1"></i>
                                    Read More
                                 </Button>
                              </div>
                           </Card.Body>
                        </Card>
                     ))}
                  </div>
               )}
            </Col>
         </Row>
      </Container>
   );
};

export default Home;