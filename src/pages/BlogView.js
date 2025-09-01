import React, { useState, useEffect, useContext } from 'react';
import { Container, Row, Col, Card, Button, Form, Alert, Badge, Modal, Spinner } from 'react-bootstrap';
import { useParams, Link, useNavigate } from 'react-router-dom';
import UserContext from '../context/UserContext';
import { notyf } from '../App';

const API_URL = process.env.REACT_APP_API_BASE_URL;

const BlogView = () => {
   const { blogId } = useParams();
   const { user } = useContext(UserContext);
   const navigate = useNavigate();
   
   const [blog, setBlog] = useState(null);
   const [loading, setLoading] = useState(true);
   const [commentContent, setCommentContent] = useState('');
   const [commentLoading, setCommentLoading] = useState(false);
   const [showDeleteModal, setShowDeleteModal] = useState(false);
   const [deleteTarget, setDeleteTarget] = useState({ type: '', id: '' });

   useEffect(() => {
      const fetchBlog = async () => {
         try {
            const response = await fetch(`${API_URL}/blogs/${blogId}`);
            const data = await response.json();
            
            if (data.success) {
               setBlog(data.blog);
            } else {
               notyf.error('Blog post not found');
               navigate('/');
            }
         } catch (error) {
            console.error('Error fetching blog:', error);
            notyf.error('Error loading blog post');
         } finally {
            setLoading(false);
         }
      };

      fetchBlog();
   }, [blogId, navigate]);

   const handleAddComment = async (e) => {
      e.preventDefault();
      if (!user.id) {
         notyf.error('Please log in to comment');
         return;
      }

      setCommentLoading(true);
      try {
         const response = await fetch(`${API_URL}/blogs/${blogId}/comments`, {
            method: 'POST',
            headers: {
               'Content-Type': 'application/json',
               'Authorization': `Bearer ${user.token}`
            },
            body: JSON.stringify({ content: commentContent })
         });

         const data = await response.json();
         
         if (data.success) {
            setBlog(data.blog);
            setCommentContent('');
            notyf.success('Comment added successfully');
         } else {
            notyf.error(data.message || 'Failed to add comment');
         }
      } catch (error) {
         console.error('Error adding comment:', error);
         notyf.error('Error adding comment');
      } finally {
         setCommentLoading(false);
      }
   };

   const handleDeleteBlog = async () => {
      try {
         const response = await fetch(`${API_URL}/blogs/${blogId}`, {
            method: 'DELETE',
            headers: {
               'Authorization': `Bearer ${user.token}`
            }
         });

         const data = await response.json();
         
         if (data.success) {
            notyf.success('Blog post deleted successfully');
            navigate('/');
         } else {
            notyf.error(data.message || 'Failed to delete blog post');
         }
      } catch (error) {
         console.error('Error deleting blog:', error);
         notyf.error('Error deleting blog post');
      }
      setShowDeleteModal(false);
   };

   const handleDeleteComment = async (commentId) => {
      try {
         const response = await fetch(`${API_URL}/blogs/${blogId}/comments/${commentId}`, {
            method: 'DELETE',
            headers: {
               'Authorization': `Bearer ${user.token}`
            }
         });

         const data = await response.json();
         
         if (data.success) {
            setBlog(data.blog);
            notyf.success('Comment deleted successfully');
         } else {
            notyf.error(data.message || 'Failed to delete comment');
         }
      } catch (error) {
         console.error('Error deleting comment:', error);
         notyf.error('Error deleting comment');
      }
      setShowDeleteModal(false);
   };

   const openDeleteModal = (type, id) => {
      setDeleteTarget({ type, id });
      setShowDeleteModal(true);
   };

   const formatDate = (dateString) => {
      return new Date(dateString).toLocaleDateString('en-US', {
         year: 'numeric',
         month: 'long',
         day: 'numeric',
         hour: '2-digit',
         minute: '2-digit'
      });
   };

   const canEditBlog = () => {
      return user.id && (user.id === blog?.author._id || user.isAdmin);
   };

   const canDeleteComment = (comment) => {
      return user.id && (user.id === comment.author._id || user.isAdmin);
   };

   if (loading) {
      return (
         <Container className="py-5 text-center">
            <Spinner animation="border" variant="primary" />
            <p className="mt-3 text-muted">Loading blog post...</p>
         </Container>
      );
   }

   if (!blog) {
      return (
         <Container className="py-5 text-center">
            <i className="bi bi-journal-x display-1 text-muted"></i>
            <h3 className="mt-3">Blog post not found</h3>
            <Button as={Link} to="/" variant="primary" className="mt-3">
               Back to Home
            </Button>
         </Container>
      );
   }

   return (
      <Container className="py-5">
         <Row>
            <Col lg={8} className="mx-auto">
               {/* Blog Post */}
               <Card className="custom-card fade-in mb-4">
                  <Card.Body className="p-4">
                     <div className="d-flex justify-content-between align-items-start mb-3">
                        <div className="flex-grow-1">
                           <h1 className="blog-title mb-3">{blog.title}</h1>
                           <div className="blog-meta">
                              <i className="bi bi-person-circle me-1"></i>
                              By <strong>{blog.authorName}</strong>
                              <span className="mx-2">•</span>
                              <i className="bi bi-calendar3 me-1"></i>
                              {formatDate(blog.createdOn)}
                              {blog.updatedOn !== blog.createdOn && (
                                 <>
                                    <span className="mx-2">•</span>
                                    <i className="bi bi-pencil me-1"></i>
                                    Updated {formatDate(blog.updatedOn)}
                                 </>
                              )}
                           </div>
                        </div>
                        
                        {canEditBlog() && (
                           <div className="d-flex gap-2">
                              <Button 
                                 as={Link} 
                                 to={`/edit-blog/${blog._id}`}
                                 variant="outline-primary" 
                                 size="sm"
                              >
                                 <i className="bi bi-pencil me-1"></i>Edit
                              </Button>
                              <Button 
                                 variant="outline-danger" 
                                 size="sm"
                                 onClick={() => openDeleteModal('blog', blog._id)}
                              >
                                 <i className="bi bi-trash me-1"></i>Delete
                              </Button>
                           </div>
                        )}
                     </div>
                     
                     <div className="blog-content" style={{ whiteSpace: 'pre-wrap' }}>
                        {blog.content}
                     </div>
                     
                     <div className="mt-4 pt-3 border-top">
                        <Badge bg="secondary" className="me-2">
                           <i className="bi bi-chat-dots me-1"></i>
                           {blog.comments.length} Comments
                        </Badge>
                     </div>
                  </Card.Body>
               </Card>

               {/* Comments Section */}
               <Card className="custom-card slide-up">
                  <Card.Body className="p-4">
                     <h4 className="mb-4">
                        <i className="bi bi-chat-dots me-2"></i>
                        Comments ({blog.comments.length})
                     </h4>

                     {/* Add Comment Form */}
                     {user.id ? (
                        <Form onSubmit={handleAddComment} className="mb-4 p-3 bg-light rounded">
                           <Form.Group>
                              <Form.Label className="fw-semibold">Add a comment</Form.Label>
                              <Form.Control
                                 as="textarea"
                                 rows={3}
                                 value={commentContent}
                                 onChange={(e) => setCommentContent(e.target.value)}
                                 placeholder="Share your thoughts..."
                                 className="form-control-custom"
                                 required
                              />
                           </Form.Group>
                           <Button 
                              type="submit" 
                              className="btn-custom-primary mt-3"
                              disabled={commentLoading}
                           >
                              {commentLoading ? (
                                 <>
                                    <span className="loading-spinner me-2"></span>
                                    Posting...
                                 </>
                              ) : (
                                 <>
                                    <i className="bi bi-send me-2"></i>
                                    Post Comment
                                 </>
                              )}
                           </Button>
                        </Form>
                     ) : (
                        <Alert variant="info" className="d-flex align-items-center">
                           <i className="bi bi-info-circle me-2"></i>
                           <Link to="/login" className="text-decoration-none">
                              Please log in to leave a comment
                           </Link>
                        </Alert>
                     )}

                     {/* Comments List */}
                     {blog.comments.length === 0 ? (
                        <div className="text-center py-4">
                           <i className="bi bi-chat display-4 text-muted"></i>
                           <p className="mt-3 text-muted">No comments yet. Be the first to comment!</p>
                        </div>
                     ) : (
                        <div>
                           {blog.comments.map((comment, index) => (
                              <div 
                                 key={comment._id} 
                                 className="comment-item" 
                                 style={{ animationDelay: `${index * 0.1}s` }}
                              >
                                 <div className="d-flex justify-content-between align-items-start">
                                    <div className="flex-grow-1">
                                       <div className="comment-author">{comment.authorName}</div>
                                       <div className="comment-content">{comment.content}</div>
                                       <div className="comment-meta">
                                          {formatDate(comment.createdOn)}
                                       </div>
                                    </div>
                                    
                                    {canDeleteComment(comment) && (
                                       <Button 
                                          variant="outline-danger" 
                                          size="sm"
                                          onClick={() => openDeleteModal('comment', comment._id)}
                                       >
                                          <i className="bi bi-trash"></i>
                                       </Button>
                                    )}
                                 </div>
                              </div>
                           ))}
                        </div>
                     )}
                  </Card.Body>
               </Card>
            </Col>
         </Row>

         {/* Delete Confirmation Modal */}
         <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)} centered>
            <Modal.Header closeButton>
               <Modal.Title>Confirm Delete</Modal.Title>
            </Modal.Header>
            <Modal.Body>
               Are you sure you want to delete this {deleteTarget.type}? This action cannot be undone.
            </Modal.Body>
            <Modal.Footer>
               <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
                  Cancel
               </Button>
               <Button 
                  variant="danger" 
                  onClick={() => {
                     if (deleteTarget.type === 'blog') {
                        handleDeleteBlog();
                     } else {
                        handleDeleteComment(deleteTarget.id);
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

export default BlogView;
