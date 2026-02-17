import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axiosConfig';

const Expenses = () => {
    const [expenses, setExpenses] = useState([]);
    const [formData, setFormData] = useState({ 
        amount: '', category: 'Office Supplies', date: new Date().toISOString().split('T')[0], description: '' 
    });
    const [editingId, setEditingId] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    const categories = ['Office Supplies', 'Software Subscriptions', 'Hardware', 'Marketing', 'Utilities', 'Travel', 'Other'];

    useEffect(() => {
        fetchExpenses();
    }, []);

    const fetchExpenses = async () => {
        try {
            const response = await api.get('/expenses');
            setExpenses(response.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setError('Failed to load expenses. Check your connection or permissions.');
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.amount || isNaN(formData.amount) || Number(formData.amount) <= 0) {
            setError('Please enter a valid amount greater than 0.');
            return;
        }
        try {
            if (editingId) {
                await api.put(`/expenses/${editingId}`, formData);
            } else {
                await api.post('/expenses', formData);
            }
            setFormData({ amount: '', category: 'Office Supplies', date: new Date().toISOString().split('T')[0], description: '' });
            setEditingId(null);
            setError('');
            fetchExpenses();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save expense.');
        }
    };

    const handleEditClick = (expense) => {
        setEditingId(expense.id);
        setFormData({
            amount: expense.amount,
            category: expense.category,
            date: new Date(expense.date).toISOString().split('T')[0],
            description: expense.description || ''
        });
        setError('');
    };

    const handleDeleteClick = async (id) => {
        if (!window.confirm("Are you sure you want to delete this expense record?")) return;
        try {
            await api.delete(`/expenses/${id}`);
            fetchExpenses();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to delete expense.');
        }
    };

    const cancelEdit = () => {
        setEditingId(null);
        setFormData({ amount: '', category: 'Office Supplies', date: new Date().toISOString().split('T')[0], description: '' });
        setError('');
    };

    const totalExpenses = expenses.reduce((sum, expense) => sum + Number(expense.amount), 0);

    
    const pageStyle = { minHeight: '100vh', backgroundColor: '#f3f4f6', fontFamily: "'Segoe UI', Tahoma, sans-serif", margin: 0, padding: 0 };
    const headerStyle = { background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)', color: 'white', padding: '20px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' };
    const contentStyle = { padding: '40px', maxWidth: '1000px', margin: '0 auto' };
    const cardStyle = { background: '#ffffff', padding: '30px', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', marginBottom: '30px' };
    const summaryCardStyle = { ...cardStyle, borderLeft: '5px solid #10b981', display: 'inline-block', padding: '20px 30px' };
    const inputStyle = { padding: '10px 14px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '15px', flexGrow: 1, minWidth: '150px', backgroundColor: '#fff' };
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
                <h1 style={{ margin: 0, fontSize: '24px' }}>Expense Tracking (Admin)</h1>
                <Link to="/dashboard" style={{ color: 'white', textDecoration: 'none', fontWeight: '600', opacity: 0.9 }}>
                    ← Back to Dashboard
                </Link>
            </header>

            <div style={contentStyle}>
                <div style={summaryCardStyle}>
                    <h3 style={{ margin: 0, color: '#6b7280', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '1px' }}>Total Expenses</h3>
                    <p style={{ margin: '5px 0 0 0', fontSize: '2rem', fontWeight: 'bold', color: '#10b981' }}>
                        ${totalExpenses.toFixed(2)}
                    </p>
                </div>

                {error && <div style={{ color: '#b91c1c', backgroundColor: '#fef2f2', padding: '12px', borderRadius: '8px', marginBottom: '20px', border: '1px solid #f87171' }}>{error}</div>}
                <div style={cardStyle}>
                    <h3 style={{ marginTop: 0, color: '#111827' }}>{editingId ? 'Edit Expense' : 'Log New Expense'}</h3>
                    <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', alignItems: 'center' }}>
                        <input type="number" name="amount" placeholder="Amount ($)" value={formData.amount} onChange={handleInputChange} step="0.01" min="0" required style={{...inputStyle, maxWidth: '120px'}} />
                        <select name="category" value={formData.category} onChange={handleInputChange} required style={inputStyle}>
                            {categories.map((cat, idx) => (
                                <option key={idx} value={cat}>{cat}</option>
                            ))}
                        </select>
                        <input type="date" name="date" value={formData.date} onChange={handleInputChange} required style={inputStyle} />
                        <input type="text" name="description" placeholder="What was this for?" value={formData.description} onChange={handleInputChange} style={{...inputStyle, flexGrow: 2}} />
                        
                        <button type="submit" style={getBtnStyle(editingId ? 'update' : 'primary')}>
                            {editingId ? 'Update' : 'Log Expense'}
                        </button>
                        {editingId && <button type="button" onClick={cancelEdit} style={getBtnStyle('cancel')}>Cancel</button>}
                    </form>
                </div>
                <div style={cardStyle}>
                    <h3 style={{ marginTop: 0, color: '#111827' }}>Expense History</h3>
                    {loading ? <p style={{ color: '#6b7280' }}>Loading records...</p> : expenses.length > 0 ? (
                        <div style={{ overflowX: 'auto' }}>
                            <table style={tableStyle}>
                                <thead>
                                    <tr>
                                        <th style={thStyle}>Date</th>
                                        <th style={thStyle}>Category</th>
                                        <th style={thStyle}>Description</th>
                                        <th style={thStyle}>Amount</th>
                                        <th style={thStyle}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {expenses.map((expense) => (
                                        <tr key={expense.id} style={{ transition: 'background-color 0.2s' }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f9fafb'} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                                            <td style={tdStyle}>{new Date(expense.date).toLocaleDateString()}</td>
                                            <td style={tdStyle}>{expense.category}</td>
                                            <td style={tdStyle}>{expense.description || '—'}</td>
                                            <td style={{ ...tdStyle, fontWeight: 'bold', color: '#10b981' }}>${Number(expense.amount).toFixed(2)}</td>
                                            <td style={{ ...tdStyle, display: 'flex', gap: '10px' }}>
                                                <button onClick={() => handleEditClick(expense)} style={getBtnStyle('edit')}>Edit</button>
                                                <button onClick={() => handleDeleteClick(expense.id)} style={getBtnStyle('delete')}>Delete</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <p style={{ color: '#6b7280' }}>No expenses logged yet.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Expenses;