import React, { useState } from 'react';
import { useRouter } from 'next/router';
import api from './api';

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            // API expects UserName and Password (PascalCase)
            const response = await api.post('/users/login', {
                UserName: username,
                Password: password
            });

            // Response structure: { error: false, data: { token: "..." } }
            const token = response.data?.data?.token;

            if (token) {
                localStorage.setItem('token', token);
                router.push('/dashboard');
            } else {
                console.log('Response:', response.data);
                alert('Login failed: Token not found in response');
            }
        } catch (error) {
            console.error(error);
            const msg = error.response?.data?.message || 'Login failed. Please check credentials.';
            alert(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container" style={{ maxWidth: '400px', marginTop: '50px' }}>
            <h1>Restaurant POS Login</h1>
            <form onSubmit={handleLogin} className="card">
                <div className="form-group">
                    <label>Username</label>
                    <input
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                        placeholder="Enter username"
                    />
                </div>
                <div className="form-group">
                    <label>Password</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        placeholder="Enter password"
                    />
                </div>
                <button type="submit" disabled={loading}>
                    {loading ? 'Logging in...' : 'Login'}
                </button>
            </form>
            <div style={{ marginTop: '20px', fontSize: '0.9em', color: '#666' }}>
                <p>Default format:</p>
                <p>User: 2301010001</p>
                <p>Pass: 2301010001@01</p>
            </div>
        </div>
    );
};

export default Login;
