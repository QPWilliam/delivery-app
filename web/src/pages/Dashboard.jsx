import React, { useState, useEffect, useCallback } from 'react';
import { GoogleMap, useJsApiLoader, Marker } from '@react-google-maps/api';
import Sidebar from '../components/Sidebar';
import api from '../services/api';

const center = {
  lat: 14.486788240723092,
  lng: -90.48377550084601
};

const Dashboard = () => {
  const [orders, setOrders] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  
  // Google Maps
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || 'YOUR_KEY_HERE' // Ensure this env var exists or hardcode for test
  });

  const [map, setMap] = React.useState(null);

  const onLoad = React.useCallback(function callback(map) {
    setMap(map);
  }, []);

  const onUnmount = React.useCallback(function callback(map) {
    setMap(null);
  }, []);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
        const [ordersRes, driversRes] = await Promise.all([
            api.get('/orders/all'),
            api.get('/admin/users') // Filters for drivers in UI or API
        ]);
        setOrders(ordersRes.data);
        setDrivers(driversRes.data.filter(u => u.role === 'driver'));
    } catch (error) {
        console.error('Error loading data', error);
    }
  };

  const handleAssignDriver = async (driverId) => {
      if (!selectedOrder) return;
      try {
          await api.post('/admin/assign', { orderId: selectedOrder.id, driverId });
          setIsAssignModalOpen(false);
          loadData();
          alert('Repartidor asignado');
      } catch (error) {
          alert('Error al asignar');
      }
  };

  const handleCreateOrder = async (e) => {
      e.preventDefault();
      const form = e.target;
      const data = {
          customer_name: form.customer_name.value,
          address: form.address.value,
          products: form.products.value,
          lat: parseFloat(form.lat.value),
          lng: parseFloat(form.lng.value),
          tracking_number: `TRK-${Date.now()}` // Auto gen
      };

      try {
          await api.post('/orders', data);
          setIsCreateModalOpen(false);
          loadData();
          alert('Orden creada');
      } catch (error) {
          alert('Error al crear orden');
      }
  };

  const handleMapRightClick = (e) => {
      const lat = e.latLng.lat();
      const lng = e.latLng.lng();
      setNewOrderCoords({ lat, lng });
      setIsCreateModalOpen(true);
  };

  // State for pre-filled coords
  const [newOrderCoords, setNewOrderCoords] = useState({ lat: 14.486788240723092, lng: -90.48377550084601 });

  return (
    <div className="flex h-screen bg-bg-app">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
            <h2 className="text-xl font-bold text-gray-800">Mapa de Operaciones</h2>
            <button 
                onClick={() => {
                    setNewOrderCoords({ lat: center.lat, lng: center.lng });
                    setIsCreateModalOpen(true);
                }}
                className="bg-primary hover:bg-primary-dark text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
            >
                <span className="material-symbols-outlined">add</span>
                Nueva Orden
            </button>
        </header>

        <div className="flex-1 relative">
            {isLoaded ? (
                <GoogleMap
                    mapContainerStyle={{ width: '100%', height: '100%' }}
                    center={center}
                    zoom={12}
                    onLoad={onLoad}
                    onUnmount={onUnmount}
                    options={{ disableDefaultUI: false }}
                    onRightClick={handleMapRightClick}
                >
                    {orders.map(order => (
                        <Marker
                            key={order.id}
                            position={{ lat: parseFloat(order.lat), lng: parseFloat(order.lng) }}
                            title={`${order.customer_name} - ${order.products || ''}`}
                            icon={order.status === 'pending' ? 'http://maps.google.com/mapfiles/ms/icons/red-dot.png' : 'http://maps.google.com/mapfiles/ms/icons/green-dot.png'}
                            onClick={() => {
                                setSelectedOrder(order);
                                if (order.status === 'pending' && !order.driver_id) {
                                  setIsAssignModalOpen(true);
                                }
                            }}
                        />
                    ))}
                </GoogleMap>
            ) : (
                <div className="flex items-center justify-center h-full">Cargando Mapa...</div>
            )}

            {/* Orders Sidebar Overlay (Optional, or just use markers) */}
            <div className="absolute top-4 right-4 w-80 bg-white rounded-xl shadow-lg max-h-[calc(100vh-10rem)] overflow-y-auto p-4 hidden md:block">
                <h3 className="font-bold text-gray-700 mb-2">Órdenes Recientes</h3>
                <div className="space-y-3">
                    {orders.map(order => (
                        <div key={order.id} className="p-3 bg-gray-50 rounded-lg border border-gray-100 hover:bg-blue-50 cursor-pointer" onClick={() => setSelectedOrder(order)}>
                            <div className="flex justify-between items-start">
                                <span className="font-bold text-sm text-gray-800">{order.customer_name}</span>
                                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                                    order.status === 'delivered' ? 'bg-green-100 text-green-700' : 
                                    order.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-600'
                                }`}>
                                    {order.status}
                                </span>
                            </div>
                            <p className="text-xs text-gray-500 mt-1 truncate">{order.products}</p>
                            <p className="text-xs text-gray-500 truncate">{order.address}</p>
                            {order.driver_id ? (
                                <p className="text-xs text-blue-600 mt-1">Repartidor: {drivers.find(d => d.id === order.driver_id)?.username || 'ID ' + order.driver_id}</p>
                            ) : (
                                <button 
                                    onClick={(e) => { e.stopPropagation(); setSelectedOrder(order); setIsAssignModalOpen(true); }}
                                    className="mt-2 text-xs bg-primary text-white px-2 py-1 rounded"
                                >
                                    Asignar Repartidor
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
      </div>

      {/* Assign Modal */}
      {isAssignModalOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
              <div className="bg-white rounded-xl p-6 w-96 max-w-full">
                  <h3 className="text-lg font-bold mb-4">Asignar Repartidor</h3>
                  <p className="text-sm text-gray-600 mb-4">Para la orden de: <strong>{selectedOrder?.customer_name}</strong></p>
                  
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                      {drivers.map(driver => (
                          <button 
                            key={driver.id}
                            onClick={() => handleAssignDriver(driver.id)}
                            className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 border border-gray-200"
                          >
                              <span className="font-medium">{driver.username}</span>
                              <span className="text-xs text-gray-400">ID: {driver.id}</span>
                          </button>
                      ))}
                      <button 
                        onClick={() => {
                            // Random assign
                            const randomDriver = drivers[Math.floor(Math.random() * drivers.length)];
                            if (randomDriver) handleAssignDriver(randomDriver.id);
                        }}
                        className="w-full flex items-center justify-center p-3 rounded-lg bg-blue-50 text-primary font-bold mt-2"
                      >
                          Asignar Aleatorio
                      </button>
                  </div>
                  <button onClick={() => setIsAssignModalOpen(false)} className="mt-4 w-full py-2 text-gray-500 hover:bg-gray-100 rounded-lg">Cancelar</button>
              </div>
          </div>
      )}

      {/* Create Modal */}
      {isCreateModalOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
              <div className="bg-white rounded-xl p-6 w-96 max-w-full shadow-2xl">
                  <h3 className="text-lg font-bold mb-4">Crear Nueva Orden</h3>
                  <form onSubmit={handleCreateOrder} className="space-y-4">
                      <div>
                          <label className="block text-xs font-bold text-gray-500 uppercase">Cliente</label>
                          <input name="customer_name" required className="w-full border border-gray-300 rounded-lg p-2 mt-1" />
                      </div>
                      <div>
                          <label className="block text-xs font-bold text-gray-500 uppercase">Dirección</label>
                          <input name="address" required className="w-full border border-gray-300 rounded-lg p-2 mt-1" />
                      </div>
                      <div>
                          <label className="block text-xs font-bold text-gray-500 uppercase">Productos</label>
                          <input name="products" placeholder="Ej: 2 Pizzas, 1 Coca-Cola" className="w-full border border-gray-300 rounded-lg p-2 mt-1" />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                          <div>
                              <label className="block text-xs font-bold text-gray-500 uppercase">Latitud</label>
                              <input name="lat" type="number" step="any" required defaultValue={newOrderCoords.lat} className="w-full border border-gray-300 rounded-lg p-2 mt-1" />
                          </div>
                          <div>
                              <label className="block text-xs font-bold text-gray-500 uppercase">Longitud</label>
                              <input name="lng" type="number" step="any" required defaultValue={newOrderCoords.lng} className="w-full border border-gray-300 rounded-lg p-2 mt-1" />
                          </div>
                      </div>
                      <div className="flex gap-2 mt-6">
                          <button type="button" onClick={() => setIsCreateModalOpen(false)} className="flex-1 py-2 text-gray-600 bg-gray-100 rounded-lg">Cancelar</button>
                          <button type="submit" className="flex-1 py-2 text-white bg-primary rounded-lg font-bold">Crear</button>
                      </div>
                  </form>
              </div>
          </div>
      )}
    </div>
  );
};

export default Dashboard;
