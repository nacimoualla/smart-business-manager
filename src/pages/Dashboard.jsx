import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';

const Dashboard = () => {
    const [stats, setStats] = useState({
        totalClients: 0,
        upcomingAppointments: 0,
        totalExpenses: 0
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const navigate = useNavigate();
    const userRole = localStorage.getItem('role');

    useEffect(() => {
        fetchDashboardStats();
    }, []);

    const fetchDashboardStats = async () => {
        try {
            const [clientsRes, appointmentsRes] = await Promise.all([
                api.get('/clients'),
                api.get('/appointments')
            ]);

            let expensesTotal = 0;
            if (userRole === 'admin') {
                const expensesRes = await api.get('/expenses');
                expensesTotal = expensesRes.data.reduce((sum, exp) => sum + Number(exp.amount), 0);
            }

            setStats({
                totalClients: clientsRes.data.length,
                upcomingAppointments: appointmentsRes.data.length,
                totalExpenses: expensesTotal
            });
            
            setLoading(false);
        } catch (err) {
            console.error(err);
            setError('Failed to load dashboard data.');
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        navigate('/login');
    };

    
    const pageStyle = {
        minHeight: '100vh',
        backgroundColor: '#f3f4f6', 
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
        margin: 0,
        padding: 0
    };

    const headerStyle = {
        background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)',
        color: 'white',
        padding: '20px 40px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
    };

    const contentStyle = {
        padding: '40px',
        maxWidth: '1200px',
        margin: '0 auto'
    };

    const gridStyle = {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '25px',
        marginTop: '30px'
    };

    const cardStyle = {
        background: '#ffffff',
        padding: '30px',
        borderRadius: '12px',
        boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        borderTop: '4px solid #2563eb' 
    };

    const adminCardStyle = {
        ...cardStyle,
        borderTop: '4px solid #10b981' 
    };

    const numberStyle = {
        fontSize: '3rem',
        margin: '15px 0',
        fontWeight: 'bold',
        color: '#1f2937'
    };

    const linkStyle = {
        display: 'block',
        textAlign: 'center',
        padding: '12px',
        backgroundColor: '#f9fafb',
        color: '#2563eb',
        textDecoration: 'none',
        borderRadius: '8px',
        fontWeight: '600',
        border: '1px solid #e5e7eb',
        transition: 'all 0.2s'
    };

    const logoutButtonStyle = {
        background: 'transparent',
        border: '1px solid rgba(255,255,255,0.5)',
        color: 'white',
        padding: '8px 16px',
        borderRadius: '6px',
        cursor: 'pointer',
        fontWeight: 'bold',
        transition: 'background 0.2s'
    };

    if (loading) return (
        <div style={{...pageStyle, display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
            <h2 style={{ color: '#1e3c72' }}>Loading Command Center...</h2>
        </div>
    );

    return (
        <div style={pageStyle}>
            <header style={headerStyle}>
                <h1 style={{ margin: 0, fontSize: '24px' }}>Smart Business Manager</h1>
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                    <span style={{ opacity: 0.9 }}>Role: {userRole.toUpperCase()}</span>
                    <button onClick={handleLogout} style={logoutButtonStyle}>Logout</button>
                </div>
            </header>
            <div style={contentStyle}>
                <h2 style={{ color: '#111827', margin: '0 0 10px 0' }}>Dashboard Overview</h2>
                <p style={{ color: '#6b7280', margin: 0 }}>Here is what's happening with your business today.</p>

                {error && <div style={{ color: '#b91c1c', backgroundColor: '#fef2f2', padding: '12px', borderRadius: '8px', marginTop: '20px' }}>{error}</div>}
                <div style={gridStyle}>
                    <div style={cardStyle}>
                        <div>
                            <h3 style={{ margin: 0, color: '#6b7280', fontSize: '16px', textTransform: 'uppercase', letterSpacing: '1px' }}>Total Clients</h3>
                            <p style={numberStyle}>{stats.totalClients}</p>
                        </div>
                        <Link to="/clients" style={linkStyle}>Manage Clients →</Link>
                    </div>
                    <div style={cardStyle}>
                        <div>
                            <h3 style={{ margin: 0, color: '#6b7280', fontSize: '16px', textTransform: 'uppercase', letterSpacing: '1px' }}>Upcoming Appointments</h3>
                            <p style={numberStyle}>{stats.upcomingAppointments}</p>
                        </div>
                        <Link to="/appointments" style={linkStyle}>View Schedule →</Link>
                    </div>
                    {userRole === 'admin' && (
                        <div style={adminCardStyle}>
                            <div>
                                <h3 style={{ margin: 0, color: '#6b7280', fontSize: '16px', textTransform: 'uppercase', letterSpacing: '1px' }}>Total Expenses</h3>
                                <p style={numberStyle}>${stats.totalExpenses.toFixed(2)}</p>
                            </div>
                            <Link to="/expenses" style={{...linkStyle, color: '#10b981'}}>Track Finances →</Link>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;