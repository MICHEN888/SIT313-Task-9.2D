import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const RegisterPage = () => {
    const [name, setName] = useState('');
    const [account, setAccount] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const { register } = useAuth();

    const handleRegister = async (e) => {
        e.preventDefault();
        setError('');

        // Determine whether the password and confirm whether the password are consistent, If not, show Passwords do not match
        if (password !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        try {
            // Send form information to the back end. Call the registration of the repository
            await register({
                name,
                account,
                email,
                password
            });
            // If successful, it will redirect to the "/" page
            navigate('/');
        } catch (err) {
            // If it fails, set an error message
            setError(err.message || 'Registration failed. Please try again.');
        }
    };

    return (
        <div className="register-container">
            <h2>Create a new account</h2>
            {error && <div className="error-message">{error}</div>}
            <form onSubmit={handleRegister}>
                <div className="form-group">
                    <label>Full Name</label>
                    {/* Input box: name */}
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                    />
                </div>
                <div className="form-group">
                    <label>Account (Username)</label>
                    {/* Input box: account */}
                    <input
                        type="text"
                        value={account}
                        onChange={(e) => setAccount(e.target.value)}
                        required
                    />
                </div>
                <div className="form-group">
                    <label>Email</label>
                    {/* Input box: email */}
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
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
                <div className="form-group">
                    <label>Confirm Password</label>
                    {/* Input box: confirmPassword */}
                    <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                    />
                </div>
                {/* Click to trigger the handleRegister method */}
                <button type="submit" className="register-button">Sign Up</button>
            </form>
            <div className="login-link">
                Already have an account? <Link to="/login">Sign in</Link>
            </div>
        </div>
    );
};

export default RegisterPage;