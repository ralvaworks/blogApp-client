import React, { useState, useContext, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge, Spinner, Table, Modal, Tab, Tabs } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import UserContext from '../context/UserContext';
import { notyf } from '../App';

const API_URL = process.env.REACT_APP_API_BASE_URL;

const AdminDashboard = () => {
   const { user } = useContext(UserContext);
   const navigate = useNavigate();
   
   const [blogs, setBlogs] = useState([]);
   const [users, setUsers] = useState([]);
   const [loading, setLoading] = useState(true);
   const [showDeleteModal, setShowDeleteModal] = useState(false);
   const [deleteTarget, setDeleteTarget] = useState({ type: '', id: '', title: '' });

   useEffect(() => {
      if (!user.id || !user.isAdmin) {
         notyf.error('Access denied. Admin privileges required.');
         navigate('/');
         return;
      }

      const fetchData = async () => {
         try {
            // Fetch all blogs
            const blogsResponse = await fetch(`${API_URL}/blogs`);
            const blogsData = await blogsResponse.json();
            
            // Fetch all users
            const usersResponse = await fetch(`${API_URL}/users/all`, {
               headers: {
                  'Authorization': `Bearer ${user.token}`
               }
            });
            const usersData = await usersResponse.json();
            
            if (blogsData.success) {
               setBlogs(blogsData.blogs);
            }
            
            if (usersData.success) {
               setUsers(usersData.users);
            }
         } catch (error) {
            console.error('Error fetching admin data:', error);
            notyf.error('Error loading dashboard data');
         } finally {
            setLoading(false);
         }
      };

      fetchData();
   }, [user.id, user.isAdmin, navigate, user.token]);

   const handleDeleteBlog = async (blogId) => {
      try {
         const response = await fetch(`${API_URL}/blogs/${blogId}`, {
            method: 'DELETE',
            headers: {
               'Authorization': `Bearer ${user.token}`
            }
         });

         const data = await response.json();
         
         if (data.success) {
            setBlogs(blogs.filter(blog => blog._id !== blogId));
            notyf.success('Blog post deleted successfully');
         } else {
            notyf.error(data.message || 'Failed to delete blog post');
         }
      } catch (error) {
         console.error('Error deleting blog:', error);
         notyf.error('Error deleting blog post');
      }
      setShowDeleteModal(false);
   };

   const openDeleteModal = (type, id, title) => {
      setDeleteTarget({ type, id, title });
      setShowDeleteModal(true);
   };

   const formatDate = (dateString) => {
      return new Date(dateString).toLocaleDateString('en-US', {
         year: 'numeric',
         month: 'short',
         day: 'numeric',
         hour: '2-digit',
         minute: '2-digit'
      });
   };

   const getTotalComments = () => {
      return blogs.reduce((total, blog) => total + blog.comments.length, 0);
   };

   if (!user.id || !user.isAdmin) {
      return null; // Will redirect in useEffect
   }

   if (loading) {
      return (
         <Container className="py-5 text-center">
            <Spinner animation="border" variant="primary" />
            <p className="mt-3 text-muted">Loading admin dashboard...</p>
         </Container>
      );
   }

   return (
      <Container className="py-5">
         <div className="text-center mb-5 fade-in">
            <i className="bi bi-gear display-4 text-primary"></i>
            <h1 className="mt-3 fw-bold">Admin Dashboard</h1>
            <p className="text-muted lead">Manage users, blog posts, and comments</p>
         </div>

         {/* Statistics Cards */}
         <Row className="mb-5">
            <Col md={3} className="mb-3">
               <Card className="custom-card text-center h-100">
                  <Card.Body>
                     <i className="bi bi-people display-6 text-primary"></i>
                     <h3 className="mt-2 mb-1">{users.length}</h3>
                     <p className="text-muted mb-0">Total Users</p>
                  </Card.Body>
               </Card>
            </Col>
            <Col md={3} className="mb-3">
               <Card className="custom-card text-center h-100">
                  <Card.Body>
                     <i className="bi bi-journal-text display-6 text-success"></i>
                     <h3 className="mt-2 mb-1">{blogs.length}</h3>
                     <p className="text-muted mb-0">Total Posts</p>
                  </Card.Body>
               </Card>
            </Col>
            <Col md={3} className="mb-3">
               <Card className="custom-card text-center h-100">
                  <Card.Body>
                     <i className="bi bi-chat-dots display-6 text-info"></i>
                     <h3 className="mt-2 mb-1">{getTotalComments()}</h3>
                     <p className="text-muted mb-0">Total Comments</p>
                  </Card.Body>
               </Card>
            </Col>
            <Col md={3} className="mb-3">
               <Card className="custom-card text-center h-100">
                  <Card.Body>
                     <i className="bi bi-shield-check display-6 text-warning"></i>
                     <h3 className="mt-2 mb-1">{users.filter(u => u.isAdmin).length}</h3>
                     <p className="text-muted mb-0">Admins</p>
                  </Card.Body>
               </Card>
            </Col>
         </Row>

         <Tabs defaultActiveKey="blogs" className="mb-4">
            {/* Blog Posts Tab */}
            <Tab eventKey="blogs" title={
               <span>
                  <i className="bi bi-journal-text me-2"></i>
                  Blog Posts ({blogs.length})
               </span>
            }>
               <Card className="custom-card">
                  <Card.Body>
                     <h5 className="mb-4">All Blog Posts</h5>
                     {blogs.length === 0 ? (
                        <div className="text-center py-4">
                           <i className="bi bi-journal-x display-4 text-muted"></i>
                           <p className="mt-3 text-muted">No blog posts available</p>
                        </div>
                     ) : (
                        <div className="table-responsive">
                           <Table striped hover>
                              <thead>
                                 <tr>
                                    <th>Title</th>
                                    <th>Author</th>
                                    <th>Created</th>
                                    <th>Comments</th>
                                    <th>Actions</th>
                                 </tr>
                              </thead>
                              <tbody>
                                 {blogs.map((blog) => (
                                    <tr key={blog._id}>
                                       <td>
                                          <Link 
                                             to={`/blog/${blog._id}`} 
                                             className="text-decoration-none fw-semibold"
                                          >
                                             {blog.title.length > 50 
                                                ? blog.title.substring(0, 50) + '...' 
                                                : blog.title
                                             }
                                          </Link>
                                       </td>
                                       <td>
                                          <Badge bg="secondary">
                                             {blog.authorName}
                                          </Badge>
                                       </td>
                                       <td className="text-muted small">
                                          {formatDate(blog.createdOn)}
                                       </td>
                                       <td>
                                          <Badge bg={blog.comments.length > 0 ? 'info' : 'light'}>
                                             {blog.comments.length}
                                          </Badge>
                                       </td>
                                       <td>
                                          <div className="d-flex gap-1">
                                             <Button 
                                                as={Link} 
                                                to={`/blog/${blog._id}`}
                                                variant="outline-primary" 
                                                size="sm"
                                             >
                                                <i className="bi bi-eye"></i>
                                             </Button>
                                             <Button 
                                                variant="outline-danger" 
                                                size="sm"
                                                onClick={() => openDeleteModal('blog', blog._id, blog.title)}
                                             >
                                                <i className="bi bi-trash"></i>
                                             </Button>
                                          </div>
                                       </td>
                                    </tr>
                                 ))}
                              </tbody>
                           </Table>
                        </div>
                     )}
                  </Card.Body>
               </Card>
            </Tab>

            {/* Users Tab */}
            <Tab eventKey="users" title={
               <span>
                  <i className="bi bi-people me-2"></i>
                  Users ({users.length})
               </span>
            }>
               <Card className="custom-card">
                  <Card.Body>
                     <h5 className="mb-4">All Users</h5>
                     {users.length === 0 ? (
                        <div className="text-center py-4">
                           <i className="bi bi-people display-4 text-muted"></i>
                           <p className="mt-3 text-muted">No users found</p>
                        </div>
                     ) : (
                        <div className="table-responsive">
                           <Table striped hover>
                              <thead>
                                 <tr>
                                    <th>Username</th>
                                    <th>Email</th>
                                    <th>Role</th>
                                    <th>Joined</th>
                                    <th>Posts</th>
                                 </tr>
                              </thead>
                              <tbody>
                                 {users.map((userItem) => (
                                    <tr key={userItem._id}>
                                       <td className="fw-semibold">
                                          {userItem.username}
                                          {userItem._id === user.id && (
                                             <Badge bg="primary" className="ms-2">You</Badge>
                                          )}
                                       </td>
                                       <td className="text-muted">
                                          {userItem.email}
                                       </td>
                                       <td>
                                          <Badge bg={userItem.isAdmin ? 'danger' : 'success'}>
                                             {userItem.isAdmin ? 'Admin' : 'User'}
                                          </Badge>
                                       </td>
                                       <td className="text-muted small">
                                          {formatDate(userItem.createdOn)}
                                       </td>
                                       <td>
                                          <Badge bg="info">
                                             {blogs.filter(blog => blog.author === userItem._id).length}
                                          </Badge>
                                       </td>
                                    </tr>
                                 ))}
                              </tbody>
                           </Table>
                        </div>
                     )}
                  </Card.Body>
               </Card>
            </Tab>
         </Tabs>

         {/* Delete Confirmation Modal */}
         <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)} centered>
            <Modal.Header closeButton>
               <Modal.Title>Confirm Delete</Modal.Title>
            </Modal.Header>
            <Modal.Body>
               <p>Are you sure you want to delete this {deleteTarget.type}?</p>
               {deleteTarget.title && (
                  <p className="text-muted">
                     <strong>Title:</strong> {deleteTarget.title}
                  </p>
               )}
               <p className="text-danger">
                  <i className="bi bi-exclamation-triangle me-2"></i>
                  This action cannot be undone.
               </p>
            </Modal.Body>
            <Modal.Footer>
               <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
                  Cancel
               </Button>
               <Button 
                  variant="danger" 
                  onClick={() => {
                     if (deleteTarget.type === 'blog') {
                        handleDeleteBlog(deleteTarget.id);
                     }
                  }}
               >
                  <i className="bi bi-trash me-1"></i>
                  Delete
               </Button>
            </Modal.Footer>
         </Modal>
      </Container>
   );
};

export default AdminDashboard;
