import React, { useContext } from 'react';
import { Navbar, Nav, Container, Button } from 'react-bootstrap';
import UserContext from '../context/UserContext';
import { Link, useNavigate } from 'react-router-dom';
import { notyf } from '../App';

const AppNavbar = () => {
   const { user, unsetUser } = useContext(UserContext);
   const navigate = useNavigate();

   const handleLogout = () => {
      unsetUser();
      notyf.success('Logged out successfully');
      navigate('/');
   };

   return (
      <Navbar expand="lg" className="navbar-custom sticky-top">
         <Container>
            <Navbar.Brand as={Link} to="/" className="navbar-brand-custom">
               <i className="bi bi-journal-richtext me-2"></i>
               BlogSpace
            </Navbar.Brand>
            
            <Navbar.Toggle aria-controls="basic-navbar-nav" />
            
            <Navbar.Collapse id="basic-navbar-nav">
               <Nav className="me-auto">
                  <Nav.Link as={Link} to="/" className="nav-link-custom">
                     <i className="bi bi-house me-1"></i>Home
                  </Nav.Link>
                  
                  {user.id && (
                     <>
                        <Nav.Link as={Link} to="/create-blog" className="nav-link-custom">
                           <i className="bi bi-plus-circle me-1"></i>Create Post
                        </Nav.Link>
                        <Nav.Link as={Link} to="/my-blogs" className="nav-link-custom">
                           <i className="bi bi-person-lines-fill me-1"></i>My Posts
                        </Nav.Link>
                        {user.isAdmin && (
                           <Nav.Link as={Link} to="/admin" className="nav-link-custom">
                              <i className="bi bi-gear me-1"></i>Admin
                           </Nav.Link>
                        )}
                     </>
                  )}
               </Nav>
               
               <Nav>
                  {user.id ? (
                     <Button 
                        variant="outline-danger" 
                        size="sm" 
                        onClick={handleLogout}
                        className="d-flex align-items-center"
                     >
                        <i className="bi bi-box-arrow-right me-1"></i>
                        Logout
                     </Button>
                  ) : (
                     <>
                        <Nav.Link as={Link} to="/login" className="nav-link-custom">
                           <i className="bi bi-box-arrow-in-right me-1"></i>Login
                        </Nav.Link>
                        <Nav.Link as={Link} to="/register" className="nav-link-custom">
                           <i className="bi bi-person-plus me-1"></i>Register
                        </Nav.Link>
                     </>
                  )}
               </Nav>
            </Navbar.Collapse>
         </Container>
      </Navbar>
   );
};

export default AppNavbar;