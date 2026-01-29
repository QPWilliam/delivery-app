import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import api from '../services/api';

const Users = () => {
    const [users, setUsers] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    useEffect(() => {
        loadUsers();
    }, []);

    const loadUsers = async () => {
        try {
            const response = await api.get('/admin/users');
            setUsers(response.data);
        } catch (error) {
            console.error('Error loading users', error);
        }
    };

    const handleCreateUser = async (e) => {
        e.preventDefault();
        const form = e.target;
        const data = {
            username: form.username.value,
            password: form.password.value,
            role: form.role.value,
            work_lat: form.work_lat.value || null,
            work_lng: form.work_lng.value || null
        };

        try {
            await api.post('/admin/users', data);
            setIsModalOpen(false);
            loadUsers();
            alert('Usuario creado exitosamente');
        } catch (error) {
            alert('Error al crear usuario');
        }
    };

    return (
        <div className="flex h-screen bg-bg-app">
            <Sidebar />
            
            <div className="flex-1 flex flex-col overflow-hidden">
                <header className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
                    <h2 className="text-xl font-bold text-gray-800">Gestión de Usuarios</h2>
                    <button 
                        onClick={() => setIsModalOpen(true)}
                        className="bg-primary hover:bg-primary-dark text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
                    >
                        <span className="material-symbols-outlined">person_add</span>
                        Nuevo Usuario
                    </button>
                </header>

                <main className="flex-1 overflow-y-auto p-6">
                    <div className="bg-white rounded-xl shadow border border-gray-200 overflow-hidden">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Usuario</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rol</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ubicación (Base)</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Creado</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {users.map(user => (
                                    <tr key={user.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.id}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{user.username}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${user.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-green-100 text-green-800'}`}>
                                                {user.role}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {user.work_lat ? `${user.work_lat}, ${user.work_lng}` : '-'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(user.created_at).toLocaleDateString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </main>
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-6 w-96 max-w-full shadow-2xl">
                        <h3 className="text-lg font-bold mb-4">Crear Nuevo Usuario</h3>
                        <form onSubmit={handleCreateUser} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase">Nombre de Usuario</label>
                                <input name="username" required className="w-full border border-gray-300 rounded-lg p-2 mt-1" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase">Contraseña</label>
                                <input name="password" type="password" required className="w-full border border-gray-300 rounded-lg p-2 mt-1" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase">Rol</label>
                                <select name="role" className="w-full border border-gray-300 rounded-lg p-2 mt-1">
                                    <option value="driver">Conductor / Repartidor</option>
                                    <option value="admin">Administrador</option>
                                </select>
                            </div>
                            
                            <div className="border-t pt-4 mt-2">
                                <p className="text-xs text-gray-400 mb-2">Para Repartidores (Base de Trabajo)</p>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 uppercase">Latitud</label>
                                        <input name="work_lat" type="number" step="any" placeholder="19.4326" className="w-full border border-gray-300 rounded-lg p-2 mt-1" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 uppercase">Longitud</label>
                                        <input name="work_lng" type="number" step="any" placeholder="-99.1332" className="w-full border border-gray-300 rounded-lg p-2 mt-1" />
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-2 mt-6">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-2 text-gray-600 bg-gray-100 rounded-lg">Cancelar</button>
                                <button type="submit" className="flex-1 py-2 text-white bg-primary rounded-lg font-bold">Crear</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Users;
