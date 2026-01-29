# Documentación de Diseño

## 1. Modelo Entidad-Relación (ERD)

La base de datos consta de dos tablas principales: `users` (conductores/admins) y `orders` (entregas).

```mermaid
erDiagram
    USERS {
        int id PK
        string username
        string password "Clave Plana/Hash"
        string role "driver/admin"
        float work_lat "Latitud Base"
        float work_lng "Longitud Base"
    }

    ORDERS {
        int id PK
        string customer_name
        string address
        float lat
        float lng
        string tracking_number
        string status "pending/delivered/failed"
        string products "JSON/Texto"
        int driver_id FK
        datetime created_at
        string delivery_proof "Ruta/URL"
    }

    USERS ||--o{ ORDERS : "entrega"
```

## 2. Diagrama de Arquitectura en la Nube

Arquitectura propuesta para despliegue en AWS (compatible con capa gratuita).

```mermaid
graph TD
    subgraph Capa Cliente
        Mobile[App Móvil (React Native)]
        Web[Dashboard Web (React/Vite)]
    end

    subgraph Capa Servidor / Nube [AWS EC2 / Elastic Beanstalk]
        LB[Balanceador de Carga / Nginx]
        API[Servidor Node.js Express]
    end

    subgraph Capa de Datos [AWS RDS]
        DB[(Base de Datos MySQL)]
    end

    subgraph Servicios Externos
        Maps[Google Maps API]
    end

    Mobile -->|API REST| LB
    Web -->|API REST| LB
    LB --> API
    API -->|Lectura/Escritura| DB
    API -->|Direcciones/Geolocalización| Maps
```

## 3. Revisión de Requisitos

### Requisitos Cumplidos

- [x] **App Móvil**: React Native (Expo).
- [x] **Login**: Funcional contra BD (tabla `users`).
- [x] **Visualización de Ruta**: Dashboard muestra mapa con puntos.
- [x] **Cálculo de ETA**: Integración Google Directions API para duración.
- [x] **Escaneo QR**: Integración de cámara, valida contra Número de Rastreo.
- [x] **Confirmación de Entrega**: Actualización de estado (Exitosa/Fallida).
- [x] **Reporte**: Vista detallada del historial del conductor.
- [x] **Portal Web**: Dashboard admin para asignar órdenes y ver lista.
- [x] **Stack Tecnológico**: Node.js, MySQL, React Native.

### Análisis de "Plus" Opcionales

- **Biométricos**: No implementado (Se usa Login Estándar).
- **Historial Mapa Web**: Parcialmente cumplido. El Dashboard Web muestra el mapa de operaciones _actuales_. La página de Historial muestra una lista _tabular_. Para cumplir completamente el requisito de "dibujar puntos visitados en una fecha", se requeriría una vista de mapa filtrada por fecha/conductor.

### Nota de Seguridad

- La autenticación actual compara contraseñas directamente. Para entornos de producción, se recomienda hash con `bcrypt`.
