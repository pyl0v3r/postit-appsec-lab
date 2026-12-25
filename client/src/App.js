import { getCurrentUser } from './utils/auth';
import React, { useEffect, useState } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { fetchPosts, logout } from './api';
import Login from './Login';
import Register from './Register';
import Posts from './Posts';
import { ToastContainer } from 'react-toastify';

function App() {
  const [posts, setPosts] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const navigate = useNavigate();

  const loadCurrentUser = async () => {
    const user = await getCurrentUser();
    setCurrentUser(user);
    setIsAuthenticated(Boolean(user));
  }
  const loadPosts = async () => {
    const data = await fetchPosts();
    setPosts(data);
  };

  useEffect(() => {
    const handleInvalidToken = () => {
      setIsAuthenticated(false);
      setCurrentUser(null);
      navigate('/login');
    };

    window.addEventListener('auth:invalid-token', handleInvalidToken);
    return () => window.removeEventListener('auth:invalid-token', handleInvalidToken);
  }, [navigate]);

  useEffect(() => {
    loadCurrentUser();
    loadPosts();
  }, [isAuthenticated]);

  const handleLogout = async () => {
    await logout();
    setIsAuthenticated(false);
    setCurrentUser(null);
    navigate('/login');
  };

  return (
    <div className="container">
      <nav style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
        <div>
          <Link to="/">Home</Link>
          {currentUser && currentUser.user && currentUser.user.username ? <p>Hello, <b>{currentUser.user.username}</b></p> : ''}
        </div>
        <div>
          {isAuthenticated ? (
            <button className="secondary" onClick={handleLogout}>Logout</button>
          ) : (
            <>
              <Link to="/login"><button className="primary">Login</button></Link>
              <Link to="/register"><button className="primary">Register</button></Link>
            </>
          )}
        </div>
      </nav>

      <Routes>
        <Route path="/login" element={<Login setIsAuthenticated={setIsAuthenticated} />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/"
          element={
            <Posts
              posts={posts}
              loadPosts={loadPosts}
              isAuthenticated={isAuthenticated}
              currentUser={currentUser}
            />
          }
        />

      </Routes>
      <ToastContainer />
    </div>
  );
}

export default App;
