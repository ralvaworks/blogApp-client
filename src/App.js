import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import { Notyf } from 'notyf';
import 'notyf/notyf.min.css';

import Home from './pages/Home';
import Register from './pages/Register';
import Login from './pages/Login';
import BlogView from './pages/BlogView';
import CreateBlog from './pages/CreateBlog';
import EditBlog from './pages/EditBlog';
import MyBlogs from './pages/MyBlogs';
import AdminDashboard from './pages/AdminDashboard';

import AppNavbar from './components/AppNavbar';

import { UserProvider } from './context/UserContext';

// Initialize Notyf
export const notyf = new Notyf({
  duration: 4000,
  position: {
    x: 'right',
    y: 'top'
  }
});

const App = () => {
   return (
      <UserProvider>
        <Router>
          <AppNavbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/register" element={<Register />} />
            <Route path="/login" element={<Login />} />
            <Route path="/blog/:blogId" element={<BlogView />} />
            <Route path="/create-blog" element={<CreateBlog />} />
            <Route path="/edit-blog/:blogId" element={<EditBlog />} />
            <Route path="/my-blogs" element={<MyBlogs />} />
            <Route path="/admin" element={<AdminDashboard />} />
          </Routes>
        </Router>
      </UserProvider>
   )
}

export default App;