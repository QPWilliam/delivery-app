import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';

const Sidebar = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));

  const handleLogout = () => {
      localStorage.removeItem('user');
      navigate('/login');
  };

  return (
    <div className="h-screen w-64 bg-white border-r border-gray-200 flex flex-col">
      <div className="p-6 border-b border-gray-200">
        <h1 className="text-2xl font-bold text-primary">Logística</h1>
        <p className="text-xs text-gray-500">Panel de Administración</p>
      </div>
      
      <nav className="flex-1 p-4 space-y-2">
        <NavLink 
            to="/dashboard" 
            className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive ? 'bg-primary/10 text-primary font-medium' : 'text-gray-600 hover:bg-gray-50'}`}
        >
            <span className="material-symbols-outlined">dashboard</span>
            Dashboard
        </NavLink>
        
        {user?.role === 'admin' && (
            <NavLink 
                to="/users" 
                className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive ? 'bg-primary/10 text-primary font-medium' : 'text-gray-600 hover:bg-gray-50'}`}
            >
                <span className="material-symbols-outlined">group</span>
                Usuarios
            </NavLink>
        )}

        <NavLink 
            to="/history" 
            className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive ? 'bg-primary/10 text-primary font-medium' : 'text-gray-600 hover:bg-gray-50'}`}
        >
            <span className="material-symbols-outlined">history</span>
            Historial
        </NavLink>
      </nav>

      <div className="p-4 border-t border-gray-200">
          <div className="flex items-center gap-3 mb-4 px-2">
              <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-gray-600 font-bold">
                  {user?.username?.charAt(0).toUpperCase()}
              </div>
              <div className="overflow-hidden">
                  <p className="text-sm font-medium text-gray-900 truncate">{user?.username}</p>
                  <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
              </div>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
              <span className="material-symbols-outlined text-lg">logout</span>
              Cerrar Sesión
          </button>
      </div>
    </div>
  );
};

export default Sidebar;
