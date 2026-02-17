import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axiosConfig';

const Clients = () => {
    const [clients, setClients] = useState([]);
    const [newClient, setNewClient] = useState({ name: '', email: '', phone: '' });
    const [editingClient, setEditingClient] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchClients();
    }, []);

    const fetchClients = async () => {
        try {
            const response = await api.get('/clients');
            setClients(response.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setError('Failed to load clients. Please check your connection.');
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        if (editingClient) {
            setEditingClient({ ...editingClient, [name]: value });
        } else {
            setNewClient({ ...newClient, [name]: value });
        }
    };

    const handleAddClient = async (e) => {
        e.preventDefault();
        if (!newClient.name.trim() || !newClient.email.trim()) {
            setError('Name and Email are strictly required.');
            return;
        }
        try {
            await api.post('/clients', newClient);
            setNewClient({ name: '', email: '', phone: '' }); 
            setError('');
            fetchClients(); 
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to add client.');
        }
    };

    const handleUpdateClient = async (e) => {
        e.preventDefault();
        if (!editingClient.name.trim() || !editingClient.email.trim()) {
            setError('Name and Email are strictly required.');
            return;
        }
        try {
            await api.put(`/clients/${editingClient.id}`, editingClient);
            setEditingClient(null);
            setError('');
            fetchClients(); 
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to update client.');
        }
    };

    const handleDeleteClient = async (id) => {
        if (!window.confirm("Are you sure you want to delete this client?")) return;
        try {
            await api.delete(`/clients/${id}`);
            fetchClients();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to delete client.');
        }
    };

    const cancelEdit = () => {
        setEditingClient(null);
        setError('');
    };

    
    const pageStyle = { minHeight: '100vh', backgroundColor: '#f3f4f6', fontFamily: "'Segoe UI', Tahoma, sans-serif", margin: 0, padding: 0 };
    const headerStyle = { background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)', color: 'white', padding: '20px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' };
    const contentStyle = { padding: '40px', maxWidth: '1000px', margin: '0 auto' };
    const cardStyle = { background: '#ffffff', padding: '30px', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', marginBottom: '30px' };
    const inputStyle = { padding: '10px 14px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '15px', flexGrow: 1, minWidth: '200px' };
    const tableStyle = { width: '100%', borderCollapse: 'collapse', marginTop: '10px' };
    const thStyle = { padding: '12px 16px', textAlign: 'left', borderBottom: '2px solid #e5e7eb', color: '#4b5563', fontWeight: '600' };
    const tdStyle = { padding: '12px 16px', borderBottom: '1px solid #e5e7eb', color: '#1f2937' };
    
    const getBtnStyle = (type) => ({
        padding: '8px 16px', borderRadius: '6px', border: 'none', cursor: 'pointer', fontWeight: '600', color: '#fff',
        background: type === 'primary' ? '#2563eb' : type === 'edit' ? '#10b981' : type === 'delete' ? '#ef4444' : type === 'cancel' ? '#6b7280' : '#f59e0b'
    });

    return (
        <div style={pageStyle}>
            {/* Header */}
            <header style={headerStyle}>
                <h1 style={{ margin: 0, fontSize: '24px' }}>Client Management</h1>
                <Link to="/dashboard" style={{ color: 'white', textDecoration: 'none', fontWeight: '600', opacity: 0.9 }}>
                    ← Back to Dashboard
                </Link>
            </header>

            <div style={contentStyle}>
                {error && <div style={{ color: '#b91c1c', backgroundColor: '#fef2f2', padding: '12px', borderRadius: '8px', marginBottom: '20px', border: '1px solid #f87171' }}>{error}</div>}

                {/* Form Card */}
                <div style={cardStyle}>
                    <h3 style={{ marginTop: 0, color: '#111827' }}>{editingClient ? 'Edit Client Details' : 'Add a New Client'}</h3>
                    <form onSubmit={editingClient ? handleUpdateClient : handleAddClient} style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', alignItems: 'center' }}>
                        <input type="text" name="name" placeholder="Full Name" value={editingClient ? editingClient.name : newClient.name} onChange={handleInputChange} required style={inputStyle} />
                        <input type="email" name="email" placeholder="Email Address" value={editingClient ? editingClient.email : newClient.email} onChange={handleInputChange} required style={inputStyle} />
                        <input type="tel" name="phone" placeholder="Phone Number" value={editingClient ? editingClient.phone : newClient.phone} onChange={handleInputChange} style={inputStyle} />
                        
                        <button type="submit" style={getBtnStyle(editingClient ? 'update' : 'primary')}>
                            {editingClient ? 'Update Client' : 'Add Client'}
                        </button>
                        {editingClient && <button type="button" onClick={cancelEdit} style={getBtnStyle('cancel')}>Cancel</button>}
                    </form>
                </div>

                {/* Table Card */}
                <div style={cardStyle}>
                    <h3 style={{ marginTop: 0, color: '#111827' }}>Active Clients</h3>
                    {loading ? <p style={{ color: '#6b7280' }}>Loading client records...</p> : clients.length > 0 ? (
                        <div style={{ overflowX: 'auto' }}>
                            <table style={tableStyle}>
                                <thead>
                                    <tr>
                                        <th style={thStyle}>Name</th>
                                        <th style={thStyle}>Email</th>
                                        <th style={thStyle}>Phone</th>
                                        <th style={thStyle}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {clients.map((client) => (
                                        <tr key={client.id} style={{ transition: 'background-color 0.2s' }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f9fafb'} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                                            <td style={tdStyle}><strong>{client.name}</strong></td>
                                            <td style={tdStyle}>{client.email}</td>
                                            <td style={tdStyle}>{client.phone || '—'}</td>
                                            <td style={{ ...tdStyle, display: 'flex', gap: '10px' }}>
                                                <button onClick={() => setEditingClient(client)} style={getBtnStyle('edit')}>Edit</button>
                                                <button onClick={() => handleDeleteClient(client.id)} style={getBtnStyle('delete')}>Delete</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <p style={{ color: '#6b7280' }}>No clients found in the database. Add one above!</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Clients;