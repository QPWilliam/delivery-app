# 🚀 Delivery App - Servidor API

Backend RESTful construido con **Node.js** y **Express**.

## Funcionalidades

- **API REST**: Endpoints para usuarios, órdenes y reportes.
- **Base de Datos**: Conexión a MySQL.
- **Integración Google Maps**: Proxy para cálculo de rutas y direcciones.

## Configuración (.env)

Crea un archivo `.env` en este directorio con:

```env
PORT=3000
DB_HOST=127.0.0.1
DB_USER=tu_usuario
DB_PASSWORD=tu_password
DB_NAME=delivery_app_v2
GOOGLE_MAPS_API_KEY=AIza...
```

## Ejecución

```bash
npm install
npm run dev
```
