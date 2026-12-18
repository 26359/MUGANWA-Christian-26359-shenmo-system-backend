# Shenmo System Frontend

**Author:** MUGANWA Christian  
**Student ID:** 26359  
**Project:** Shenmo System (Full-Stack Customer Service Management)  
**Repository:** `shenmo-system-frontend`

## Overview

React single-page administration dashboard connected to the Shenmo System Spring Boot REST API and PostgreSQL database. Supports complete management of skills, counters, customers, agents, service requests, and service notes, along with live dashboard statistics and date-range filtering.

## Technology Stack

### Frontend
- React 19
- Vite 6
- JavaScript (ES Modules, Functional Components, React Hooks)
- React Router v7 (`BrowserRouter`, `Routes`, `Route`, `NavLink`, `Outlet`, `useParams`, `useNavigate`)
- Axios (centralized HTTP client)
- Lucide React (icons)
- Custom CSS (design tokens, responsive grid, container queries, native `<dialog>` confirmation modals)

### Backend
- Java 17+ / 25 (configured in `pom.xml`)
- Spring Boot 4.1.2
- Spring Web MVC & Spring Data JPA
- Maven (`mvnw` / `mvnw.cmd`)
- PostgreSQL (`shenmo_system`)

## PostgreSQL Configuration

1. Ensure PostgreSQL is installed and running on `localhost:5432`.
2. Create the database if it does not already exist:
   ```sql
   CREATE DATABASE shenmo_system;
   ```
3. In the backend directory (`MUGANWA-Christian-26359-shenmo-system-backend-master`), create an `application-local.properties` file (gitignored) with your local PostgreSQL password:
   ```properties
   spring.datasource.password=YOUR_POSTGRES_PASSWORD
   ```
   *(Never commit `application-local.properties` or database credentials to version control.)*

## API Connection Configuration

- **Base URL:** `http://localhost:8080/api` (configured centrally in `src/api/api.js`)
- **CORS:** Configured in the Spring Boot backend (`CorsConfig.java`) to allow `http://localhost:5173` with methods `GET, POST, PUT, PATCH, DELETE, OPTIONS`.

## Installation & Running

### 1. Run the Backend
From `MUGANWA-Christian-26359-shenmo-system-backend-master`:
```bash
# Windows
.\mvnw.cmd spring-boot:run

# macOS / Linux
./mvnw spring-boot:run
```
Ensure port `8080` is free before starting Spring Boot. The backend seeds sample data automatically via `src/main/resources/data.sql`.

### 2. Install & Run the Frontend
From `shenmo-system-frontend`:
```bash
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

### 3. Production Build
```bash
npm run build
```

## Implemented Routes & Features

- `/` — Dashboard overview with summary stats and service requests grouped by status
- `/customers` — Full Customer CRUD, search by last name, and link to customer service-note history
- `/customers/:customerCode/service-notes` — Customer service-note history and note deletion
- `/agents` — Full Agent CRUD displaying assigned counter and skills
- `/agents/:id` — Agent details, assigned customers, skill assignment, and counter reassignment
- `/skills` — Full Skill CRUD with all/unused filtering
- `/counters` — Full Counter CRUD with all/free filtering
- `/service-requests` — Service requests list, status filtering, date-range filtering, status transitions, and delete
- `/service-requests/new` — Create service request form (status assigned automatically by backend)
- `/service-requests/:id` — Service request details and resolved-only service note creation
- `*` — 404 Page Not Found inside shared navigation layout
