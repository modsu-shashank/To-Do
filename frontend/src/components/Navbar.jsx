import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { CheckSquare, LogOut, User } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleBrandClick = (e) => {
    e.preventDefault();
    console.log('TaskMaster clicked');
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand" onClick={handleBrandClick}>
          <CheckSquare className="icon" />
          <span>TaskMaster</span>
        </Link>
        <div className="navbar-menu">
          {user ? (
            <>
              <span className="navbar-user">
                <User size={18} /> {user.name}
              </span>
              <button onClick={handleLogout} className="btn btn-outline">
                <LogOut size={18} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost">Login</Link>
              <Link to="/register" className="btn btn-primary">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
