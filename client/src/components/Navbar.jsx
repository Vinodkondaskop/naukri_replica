import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
    const { user, logout } = useAuth();
    const location = useLocation();

    const isActive = (path) => location.pathname === path ? 'active' : '';

    return (
        <nav className="navbar">
            <div className="navbar-inner">
                <Link to="/" className="navbar-logo">
                    <span className="logo-icon">L</span>
                    LocalHire
                </Link>

                <div className="navbar-links">
                    <Link to="/" className={isActive('/')}>Home</Link>
                    <Link to="/jobs" className={isActive('/jobs')}>Jobs</Link>

                    {!user ? (
                        <>
                            <Link to="/login" className={isActive('/login')}>Login</Link>
                            <Link to="/register" className={`nav-btn-primary ${isActive('/register')}`}>Register</Link>
                        </>
                    ) : (
                        <>
                            {user.role === 'candidate' && (
                                <Link to="/candidate/dashboard" className={isActive('/candidate/dashboard')}>Dashboard</Link>
                            )}
                            {user.role === 'recruiter' && (
                                <Link to="/recruiter/dashboard" className={isActive('/recruiter/dashboard')}>My Store</Link>
                            )}
                            {user.role === 'admin' && (
                                <Link to="/admin/dashboard" className={isActive('/admin/dashboard')}>Admin</Link>
                            )}
                            <div className="nav-user-badge">
                                <span className={`role-dot ${user.role}`}></span>
                                {user.name}
                            </div>
                            <button onClick={logout}>Logout</button>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
