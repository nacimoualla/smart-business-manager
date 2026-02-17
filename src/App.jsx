import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Clients from './pages/Clients';
import Appointments from './pages/Appointments';
import Expenses from './pages/Expenses';


const ProtectedRoute = ({ children, allowedRoles }) => {
    const token = localStorage.getItem('token');
    const userRole = localStorage.getItem('role'); 

    if (!token) {
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles && !allowedRoles.includes(userRole)) {
        return <Navigate to="/dashboard" replace />; 
    }

    return children;
};

function App() {
    return (
        <Router>
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/dashboard" element={
                    <ProtectedRoute allowedRoles={['admin', 'user']}>
                        <Dashboard />
                    </ProtectedRoute>
                } />
                <Route path="/clients" element={
                    <ProtectedRoute allowedRoles={['admin', 'user']}>
                        <Clients />
                    </ProtectedRoute>
                } />
                <Route path="/appointments" element={
                    <ProtectedRoute allowedRoles={['admin', 'user']}>
                        <Appointments />
                    </ProtectedRoute>
                } />
                <Route path="/expenses" element={
                    <ProtectedRoute allowedRoles={['admin']}>
                        <Expenses />
                    </ProtectedRoute>
                } />
                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
        </Router>
    );
}

export default App;