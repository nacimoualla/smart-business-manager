import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axiosConfig';

const Appointments = () => {
    const [appointments, setAppointments] = useState([]);
    const [clients, setClients] = useState([]);
    const [formData, setFormData] = useState({ client_id: '', appointment_date: '', description: '' });
    const [editingId, setEditingId] = useState(null); 
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [clientsResponse, appointmentsResponse] = await Promise.all([
                api.get('/clients'),
                api.get('/appointments')
            ]);
            setClients(clientsResponse.data);
            setAppointments(appointmentsResponse.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setError('Failed to load data. Please check your connection.');
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.client_id || !formData.appointment_date) {
            setError('Client and Date/Time are required.');
            return;
        }
        try {
            if (editingId) {
                await api.put(`/appointments/${editingId}`, formData);
            } else {
                await api.post('/appointments', formData);
            }
            setFormData({ client_id: '', appointment_date: '', description: '' });
            setEditingId(null);
            setError('');
            fetchData(); 
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save appointment.');
        }
    };

    const handleEditClick = (appt) => {
        setEditingId(appt.id);
        setFormData({
            client_id: appt.client_id,
            appointment_date: new Date(appt.appointment_date).toISOString().slice(0, 16),
            description: appt.description || ''
        });
        setError('');
    };

    const handleDeleteClick = async (id) => {
        if (!window.confirm("Are you sure you want to cancel and delete this appointment?")) return;
        try {
            await api.delete(`/appointments/${id}`);
            fetchData();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to delete appointment.');
        }
    };

    const cancelEdit = () => {
        setEditingId(null);
        setFormData({ client_id: '', appointment_date: '', description: '' });
        setError('');
    };

    const getClientName = (id) => {
        const client = clients.find(c => c.id === parseInt(id));
        return client ? client.name : 'Unknown Client';
    };

    
    const pageStyle = { minHeight: '100vh', backgroundColor: '#f3f4f6', fontFamily: "'Segoe UI', Tahoma, sans-serif", margin: 0, padding: 0 };
    const headerStyle = { background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)', color: 'white', padding: '20px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' };
    const contentStyle = { padding: '40px', maxWidth: '1000px', margin: '0 auto' };
    const cardStyle = { background: '#ffffff', padding: '30px', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', marginBottom: '30px' };
    const inputStyle = { padding: '10px 14px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '15px', flexGrow: 1, minWidth: '200px', backgroundColor: '#fff' };
    const tableStyle = { width: '100%', borderCollapse: 'collapse', marginTop: '10px' };
    const thStyle = { padding: '12px 16px', textAlign: 'left', borderBottom: '2px solid #e5e7eb', color: '#4b5563', fontWeight: '600' };
    const tdStyle = { padding: '12px 16px', borderBottom: '1px solid #e5e7eb', color: '#1f2937' };
    
    const getBtnStyle = (type) => ({
        padding: '8px 16px', borderRadius: '6px', border: 'none', cursor: 'pointer', fontWeight: '600', color: '#fff',
        background: type === 'primary' ? '#2563eb' : type === 'edit' ? '#10b981' : type === 'delete' ? '#ef4444' : type === 'cancel' ? '#6b7280' : '#f59e0b'
    });

    return (
        <div style={pageStyle}>
            <header style={headerStyle}>
                <h1 style={{ margin: 0, fontSize: '24px' }}>Appointment Scheduling</h1>
                <Link to="/dashboard" style={{ color: 'white', textDecoration: 'none', fontWeight: '600', opacity: 0.9 }}>
                    ← Back to Dashboard
                </Link>
            </header>

            <div style={contentStyle}>
                {error && <div style={{ color: '#b91c1c', backgroundColor: '#fef2f2', padding: '12px', borderRadius: '8px', marginBottom: '20px', border: '1px solid #f87171' }}>{error}</div>}
                <div style={cardStyle}>
                    <h3 style={{ marginTop: 0, color: '#111827' }}>{editingId ? 'Edit Appointment' : 'Schedule New Appointment'}</h3>
                    <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', alignItems: 'center' }}>
                        <select name="client_id" value={formData.client_id} onChange={handleInputChange} required style={inputStyle}>
                            <option value="" disabled>Select a Client</option>
                            {clients.map(client => (
                                <option key={client.id} value={client.id}>{client.name}</option>
                            ))}
                        </select>
                        <input type="datetime-local" name="appointment_date" value={formData.appointment_date} onChange={handleInputChange} required style={inputStyle} />
                        <input type="text" name="description" placeholder="Purpose of appointment..." value={formData.description} onChange={handleInputChange} style={inputStyle} />
                        
                        <button type="submit" style={getBtnStyle(editingId ? 'update' : 'primary')}>
                            {editingId ? 'Update' : 'Schedule'}
                        </button>
                        {editingId && <button type="button" onClick={cancelEdit} style={getBtnStyle('cancel')}>Cancel</button>}
                    </form>
                </div>
                <div style={cardStyle}>
                    <h3 style={{ marginTop: 0, color: '#111827' }}>Upcoming Appointments</h3>
                    {loading ? <p style={{ color: '#6b7280' }}>Loading appointments...</p> : appointments.length > 0 ? (
                        <div style={{ overflowX: 'auto' }}>
                            <table style={tableStyle}>
                                <thead>
                                    <tr>
                                        <th style={thStyle}>Client</th>
                                        <th style={thStyle}>Date & Time</th>
                                        <th style={thStyle}>Description</th>
                                        <th style={thStyle}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {appointments.map((appt) => (
                                        <tr key={appt.id} style={{ transition: 'background-color 0.2s' }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f9fafb'} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                                            <td style={tdStyle}><strong>{getClientName(appt.client_id)}</strong></td>
                                            <td style={tdStyle}>{new Date(appt.appointment_date).toLocaleString()}</td>
                                            <td style={tdStyle}>{appt.description || '—'}</td>
                                            <td style={{ ...tdStyle, display: 'flex', gap: '10px' }}>
                                                <button onClick={() => handleEditClick(appt)} style={getBtnStyle('edit')}>Edit</button>
                                                <button onClick={() => handleDeleteClick(appt.id)} style={getBtnStyle('delete')}>Cancel</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <p style={{ color: '#6b7280' }}>No appointments scheduled yet.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Appointments;