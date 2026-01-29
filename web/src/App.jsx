import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Users from './pages/Users';
import History from './pages/History';

function App() {
  const PrivateRoute = ({ children }) => {
      const user = localStorage.getItem('user');
      return user ? children : <Navigate to="/login" />;
  };

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route 
            path="/dashboard" 
            element={
                <PrivateRoute>
                    <Dashboard />
                </PrivateRoute>
            } 
        />
        <Route 
            path="/users" 
            element={
                <PrivateRoute>
                    <Users />
                </PrivateRoute>
            } 
        />
        <Route 
            path="/history" 
            element={
                <PrivateRoute>
                    <History />
                </PrivateRoute>
            } 
        />
        {/* Redirect root to dashboard */}
        <Route path="/" element={<Navigate to="/dashboard" />} />
      </Routes>
    </Router>
  );
}

export default App;
