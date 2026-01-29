# Delivery App V2

Sistema completo de gestión de entregas que incluye una Aplicación Móvil para repartidores, un Panel Web Administrativo y una API Backend.

## 📋 Descripción del Proyecto

Este proyecto resuelve la necesidad de gestionar rutas de entrega de manera eficiente. Permite a los administradores asignar órdenes y monitorear operaciones en tiempo real, mientras que los repartidores reciben rutas optimizadas, escanean códigos QR para validar entregas y reportan resultados.

### Componentes Principales

1.  **Backend (Node.js + Express + MySQL)**: API REST que gestiona usuarios, órdenes ya la lógica de negocio.
2.  **App Móvil (React Native + Expo)**: Herramienta para el conductor. Muestra mapa, ruta sugerida, permite escanear QR y finalizar entregas.
3.  **Web Dashboard (React + Vite)**: Panel de control para administradores. Permite crear usuarios, órdenes y visualizar el mapa operativo.

## 🚀 Instrucciones de Ejecución

### Prerrequisitos

- Node.js instalado (v16+).
- MySQL Server corriendo localmente (o en la nube).
- Clave de Google Maps API configurada.

### 1. Configuración de Base de Datos

Ejecuta el script SQL ubicado en `server/schema.sql` en tu gestor de base de datos para crear las tablas necesarias.

### 2. Backend (Servidor)

```bash
cd server
npm install
# Crea un archivo .env basado en el ejemplo (configura DB y Google Maps Key)
node setup_db.js # Opcional: para sembrar datos iniciales
npm run dev
```

El servidor correrá en `http://localhost:3000`.

### 3. Panel Web (Administrador)

```bash
cd web
npm install
npm run dev
```

Accede desde tu navegador a la URL que indique la consola (ej. `http://localhost:5173`).

### 4. App Móvil (Repartidor)

```bash
cd mobile
npm install
npx expo start
```

Escanea el código QR con tu móvil (usando Expo Go) o corre en el emulador de Android/iOS.

## 📂 Documentación y Entregables

Dentro de la carpeta `docs/` encontrarás:

- **[Documentación de Diseño](docs/documentacion_diseño.md)**: Incluye:
  - **Modelo Entidad-Relación (ERD)** de la base de datos.
  - **Diagrama de Arquitectura en la Nube**.
  - Checklist de requisitos.

## ☁️ Arquitectura en la Nube (Explicación)

Aunque este proyecto corre localmente, está diseñado para desplegarse en la nube:

- **App y Web**: Son clientes que consumen la misma API.
- **API**: Puede alojarse en servicios como AWS EC2 o Elastic Beanstalk.
- **Base de Datos**: Se recomienda usar Amazon RDS para MySQL.
- **Google Maps**: Servicio externo consumido directamente por los clientes y el servidor para cálculos de ruta.

---

Desarrollado con ❤️ usando React Native, Node.js y React.
