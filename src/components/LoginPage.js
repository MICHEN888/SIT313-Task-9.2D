import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
    // account
    const [account, setAccount] = useState('');
    // password
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const { login } = useAuth();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');

        try {
            // Call the login method in the repository
            await login(account, password);
            // If successful, it will redirect to the "/" page
            navigate('/');
        } catch (err) {
            // If it fails, set an error message
            setError(err.message || 'Login failed. Please try again.');
        }
    };

    return (
        <div className="login-container">
            <h2>Sign in to DEV@Deakin</h2>
            {error && <div className="error-message">{error}</div>}
            <form onSubmit={handleLogin}>
                <div className="form-group">
                    <label>Account</label>
                    {/* Input box: Account */}
                    <input
                        type="text"
                        value={account}
                        onChange={(e) => setAccount(e.target.value)}
                        required
                    />
                </div>
                <div className="form-group">
                    <label>Password</label>
                    {/* Input box: password */}
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                </div>
                {/* Trigger the handleLogin method to log in */}
                <button type="submit" className="login-button">Sign In</button> 
            </form>
            <div className="signup-link">
                Don't have an account? <Link to="/register">Sign up</Link>
            </div>
        </div>
    );
};

export default LoginPage;