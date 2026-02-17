import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';

const Login = () => {
    const [isLoginMode, setIsLoginMode] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(''); 
        setLoading(true);

        try {
            if (isLoginMode) {
                
                const response = await api.post('/login', { email, password });
                localStorage.setItem('token', response.data.token);
                localStorage.setItem('role', response.data.role);
                navigate('/dashboard');
            } else {
                
                await api.post('/register', { email, password, role: 'admin' });
                
                
                const loginResponse = await api.post('/login', { email, password });
                localStorage.setItem('token', loginResponse.data.token);
                localStorage.setItem('role', loginResponse.data.role);
                navigate('/dashboard');
            }
        } catch (err) {
            console.error("Auth failed:", err);
            
            setError(err.response?.data?.message || 'Invalid credentials or connection error.');
        } finally {
            setLoading(false);
        }
    };

    const toggleMode = () => {
        setIsLoginMode(!isLoginMode);
        setError(''); 
        setEmail('');
        setPassword('');
    };


    const containerStyle = {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        
        position: 'fixed', 
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        
        background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)', 
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif"
    };

    const cardStyle = {
        background: '#ffffff',
        padding: '40px 50px',
        borderRadius: '12px',
        boxShadow: '0 15px 30px rgba(0,0,0,0.3)',
        width: '100%',
        maxWidth: '420px',
        textAlign: 'center',
        boxSizing: 'border-box'
    };

    const inputStyle = {
        width: '100%',
        padding: '14px',
        marginBottom: '15px',
        borderRadius: '8px',
        border: error ? '2px solid #dc3545' : '1px solid #d1d5db',
        backgroundColor: '#f9fafb',
        color: '#111827',
        boxSizing: 'border-box',
        fontSize: '16px',
        outline: 'none',
        transition: 'border-color 0.2s',
    };

    const buttonStyle = {
        width: '100%',
        padding: '14px',
        backgroundColor: '#2563eb', 
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        fontSize: '16px',
        fontWeight: 'bold',
        cursor: 'pointer',
        transition: 'background-color 0.3s',
        marginTop: '10px'
    };

    return (
        <div style={containerStyle}>
            <div style={cardStyle}>
                <h2 style={{ color: '#1f2937', marginBottom: '8px', fontSize: '24px' }}>
                    Smart Business
                </h2>
                <p style={{ color: '#6b7280', marginBottom: '30px', fontSize: '15px' }}>
                    {isLoginMode ? 'Sign in to your management dashboard' : 'Register a new admin account'}
                </p>

                {error && (
                    <div style={{ color: '#b91c1c', backgroundColor: '#fef2f2', border: '1px solid #f87171', padding: '12px', borderRadius: '8px', marginBottom: '20px', fontSize: '14px' }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <input 
                        type="email" 
                        placeholder="Email Address" 
                        value={email} 
                        onChange={(e) => setEmail(e.target.value)} 
                        required 
                        style={inputStyle}
                    />
                    <input 
                        type="password" 
                        placeholder="Password" 
                        value={password} 
                        onChange={(e) => setPassword(e.target.value)} 
                        required 
                        style={inputStyle}
                    />
                    <button type="submit" style={buttonStyle} disabled={loading}>
                        {loading ? 'Processing...' : (isLoginMode ? 'Log In' : 'Sign Up')}
                    </button>
                </form>

                <div style={{ marginTop: '25px', fontSize: '14px', color: '#4b5563' }}>
                    {isLoginMode ? "Don't have an account? " : "Already have an account? "}
                    <span 
                        onClick={toggleMode} 
                        style={{ color: '#2563eb', cursor: 'pointer', fontWeight: '600' }}
                    >
                        {isLoginMode ? 'Sign Up' : 'Log In'}
                    </span>
                </div>
            </div>
        </div>
    )
}
export default Login