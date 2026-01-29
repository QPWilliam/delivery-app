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
    subgraph ClientLayer ["Capa Cliente"]
        Mobile["App Móvil (React Native)"]
        Web["Dashboard Web (React/Vite)"]
    end

    subgraph ServerLayer ["Capa Servidor / Nube (AWS EC2 / Elastic Beanstalk)"]
        LB["Balanceador de Carga / Nginx"]
        API["Servidor Node.js Express"]
    end

    subgraph DataLayer ["Capa de Datos (AWS RDS)"]
        DB[("Base de Datos MySQL")]
    end

    subgraph ExternalServices ["Servicios Externos"]
        Maps["Google Maps API"]
    end

    Mobile -->|API REST| LB
    Web -->|API REST| LB
    LB --> API
    API -->|Lectura/Escritura| DB
    API -->|Direcciones/Geolocalización| Maps
```
