import React, { useState, useContext, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge, Spinner } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import UserContext from '../context/UserContext';
import { notyf } from '../App';

const API_URL = process.env.REACT_APP_API_BASE_URL;

const MyBlogs = () => {
   const { user } = useContext(UserContext);
   const navigate = useNavigate();
   
   const [blogs, setBlogs] = useState([]);
   const [loading, setLoading] = useState(true);

   useEffect(() => {
      if (!user.id) {
         notyf.error('Please log in to view your blog posts');
         navigate('/login');
         return;
      }

      const fetchMyBlogs = async () => {
         try {
            const response = await fetch(`${API_URL}/blogs/my/posts`, {
               headers: {
                  'Authorization': `Bearer ${user.token}`
               }
            });
            const data = await response.json();
            
            if (data.success) {
               setBlogs(data.blogs);
            } else {
               notyf.error(data.message || 'Failed to fetch your blog posts');
            }
         } catch (error) {
            console.error('Error fetching my blogs:', error);
            notyf.error('Error loading your blog posts');
         } finally {
            setLoading(false);
         }
      };

      fetchMyBlogs();
   }, [user.id, navigate, user.token]);

   const formatDate = (dateString) => {
      return new Date(dateString).toLocaleDateString('en-US', {
         year: 'numeric',
         month: 'long',
         day: 'numeric'
      });
   };

   const truncateContent = (content, maxLength = 150) => {
      if (content.length <= maxLength) return content;
      return content.substr(0, maxLength) + '...';
   };

   if (!user.id) {
      return null; // Will redirect in useEffect
   }

   return (
      <Container className="py-5">
         <Row>
            <Col lg={10} className="mx-auto">
               <div className="text-center mb-5 fade-in">
                  <i className="bi bi-person-lines-fill display-4 text-primary"></i>
                  <h1 className="mt-3 fw-bold">My Blog Posts</h1>
                  <p className="text-muted lead">Manage and view all your published articles</p>
               </div>

               {loading ? (
                  <div className="text-center py-5">
                     <Spinner animation="border" variant="primary" />
                     <p className="mt-3 text-muted">Loading your blog posts...</p>
                  </div>
               ) : (
                  <>
                     <div className="d-flex justify-content-between align-items-center mb-4">
                        <div>
                           <h3 className="mb-1">Your Articles</h3>
                           <Badge bg="secondary" className="fs-6">
                              {blogs.length} {blogs.length === 1 ? 'post' : 'posts'}
                           </Badge>
                        </div>
                        <Button 
                           as={Link} 
                           to="/create-blog" 
                           className="btn-custom-primary"
                        >
                           <i className="bi bi-plus-circle me-2"></i>
                           New Post
                        </Button>
                     </div>

                     {blogs.length === 0 ? (
                        <Card className="text-center py-5 custom-card">
                           <Card.Body>
                              <i className="bi bi-journal-plus display-1 text-muted"></i>
                              <h4 className="mt-3">No blog posts yet</h4>
                              <p className="text-muted mb-4">
                                 You haven't written any blog posts yet. Share your first story with the world!
                              </p>
                              <Button 
                                 as={Link} 
                                 to="/create-blog" 
                                 className="btn-custom-primary"
                              >
                                 <i className="bi bi-plus-circle me-2"></i>
                                 Write Your First Post
                              </Button>
                           </Card.Body>
                        </Card>
                     ) : (
                        <div className="slide-up">
                           {blogs.map((blog, index) => (
                              <Card 
                                 key={blog._id} 
                                 className="blog-card mb-4" 
                                 style={{ animationDelay: `${index * 0.1}s` }}
                              >
                                 <Card.Body>
                                    <Row>
                                       <Col md={8}>
                                          <h4 className="blog-title mb-2">
                                             <Link 
                                                to={`/blog/${blog._id}`} 
                                                className="text-decoration-none text-dark"
                                             >
                                                {blog.title}
                                             </Link>
                                          </h4>
                                          
                                          <div className="blog-meta mb-3">
                                             <i className="bi bi-calendar3 me-1"></i>
                                             Created {formatDate(blog.createdOn)}
                                             {blog.updatedOn !== blog.createdOn && (
                                                <>
                                                   <span className="mx-2">•</span>
                                                   <i className="bi bi-pencil me-1"></i>
                                                   Updated {formatDate(blog.updatedOn)}
                                                </>
                                             )}
                                             <span className="mx-2">•</span>
                                             <i className="bi bi-chat-dots me-1"></i>
                                             {blog.comments.length} comments
                                          </div>
                                          
                                          <p className="blog-content mb-3">
                                             {truncateContent(blog.content)}
                                          </p>
                                       </Col>
                                       
                                       <Col md={4} className="d-flex flex-column justify-content-between">
                                          <div className="mb-3">
                                             <Badge 
                                                bg={blog.comments.length > 0 ? 'success' : 'secondary'} 
                                                className="mb-2"
                                             >
                                                {blog.comments.length > 0 ? 'Has Comments' : 'No Comments'}
                                             </Badge>
                                          </div>
                                          
                                          <div className="d-flex flex-column gap-2">
                                             <Button 
                                                as={Link} 
                                                to={`/blog/${blog._id}`} 
                                                variant="primary" 
                                                size="sm"
                                                className="w-100"
                                             >
                                                <i className="bi bi-eye me-1"></i>
                                                View Post
                                             </Button>
                                             
                                             <Button 
                                                as={Link} 
                                                to={`/edit-blog/${blog._id}`} 
                                                variant="outline-primary" 
                                                size="sm"
                                                className="w-100"
                                             >
                                                <i className="bi bi-pencil me-1"></i>
                                                Edit
                                             </Button>
                                          </div>
                                       </Col>
                                    </Row>
                                 </Card.Body>
                              </Card>
                           ))}
                        </div>
                     )}
                  </>
               )}
            </Col>
         </Row>
      </Container>
   );
};

export default MyBlogs;
