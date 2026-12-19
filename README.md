# Shenmo System

Shenmo System is a full-stack customer service management application. The React dashboard uses a Spring Boot REST API backed by PostgreSQL to manage skills, counters, agents, customers, service requests, and service notes.

- **Author:** MUGANWA Christian
- **Student ID:** 26359
- **Backend repository:** [Shenmo System backend](https://github.com/26359/MUGANWA-Christian-26359-shenmo-system-backend)

## Architecture

```text
backend/   Spring Boot 4.1.2, Java 25, Maven, PostgreSQL
frontend/  React 19, Vite 6, React Router, Axios
```

The applications are independent: Maven dependencies and commands live under `backend/`; npm dependencies and commands live under `frontend/`.

## Requirements

- Java 25
- PostgreSQL
- Node.js and npm

The Maven wrapper is included. The frontend dependencies are listed in `frontend/package-lock.json`.

## Database setup

Create a PostgreSQL database named `shenmo_system` on `localhost:5432`:

```sql
CREATE DATABASE shenmo_system;
```

The checked-in `backend/src/main/resources/application.properties` configures the local database URL and imports `backend/application-local.properties` when present. Create that ignored local file to set your database credentials, for example:

```properties
spring.datasource.username=postgres
spring.datasource.password=YOUR_POSTGRES_PASSWORD
```

Keep real credentials out of tracked files. Hibernate updates the schema and `data.sql` seeds sample records when the backend starts.

## Run the backend

From the repository root:

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

The API listens on `http://localhost:8080`. To compile and run backend tests:

```powershell
.\mvnw.cmd test
```

The Postman collection is at `backend/shenmo-system-midterm.postman_collection.json`.

## Run the frontend

In a second terminal from the repository root:

```powershell
cd frontend
npm ci
npm run dev
```

Open `http://localhost:5173`. The frontend API client in `frontend/src/api/api.js` uses `http://localhost:8080/api`; the backend CORS configuration allows the Vite origin at `http://localhost:5173`.

Build the production frontend bundle with:

```powershell
cd frontend
npm run build
```

## Directory structure

```text
.
├── backend/
│   ├── .mvn/
│   ├── src/
│   ├── mvnw
│   ├── mvnw.cmd
│   ├── pom.xml
│   ├── README.md
│   └── shenmo-system-midterm.postman_collection.json
├── frontend/
│   ├── src/
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   └── README.md
├── .gitignore
└── README.md
```
