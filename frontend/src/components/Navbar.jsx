import React, { useContext, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const [isDemo, setIsDemo] = useState(!localStorage.getItem('gemini_api_key'));

    // Re-check demo mode whenever storage changes
    useEffect(() => {
        const check = () => setIsDemo(!localStorage.getItem('gemini_api_key'));
        window.addEventListener('storage', check);
        const interval = setInterval(check, 1000);
        return () => { window.removeEventListener('storage', check); clearInterval(interval); };
    }, []);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="navbar">
            <Link to="/" className="nav-brand">
                StudySpark
            </Link>
            <ul className="nav-links">
                <li><Link to="/">Home</Link></li>
                {user ? (
                    <>
                        <li><Link to="/notes">Generate Aids</Link></li>
                        <li><Link to="/quiz">My Quizzes</Link></li>
                        <li><Link to="/flashcards">My Flashcards</Link></li>
                        <li><Link to="/profile">Profile</Link></li>
                        <li>
                            <Link to="/settings" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                {isDemo && (
                                    <span title="Demo Mode — click to add your API key" style={{
                                        background: '#f59e0b',
                                        color: '#fff',
                                        borderRadius: '999px',
                                        fontSize: '0.65rem',
                                        fontWeight: 700,
                                        padding: '2px 7px',
                                        letterSpacing: '0.05em'
                                    }}>DEMO</span>
                                )}
                                Settings
                            </Link>
                        </li>
                        <li><button onClick={handleLogout} className="logout-btn">Logout</button></li>
                    </>
                ) : (
                    <>
                        <li><Link to="/login">Login</Link></li>
                        <li><Link to="/register">Register</Link></li>
                    </>
                )}
            </ul>
        </nav>
    );
};

export default Navbar;
