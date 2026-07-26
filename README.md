# Scholar - Student Management

Scholar is a full-stack student management application with a French user
interface. It manages students, subjects, assessments, grades, academic
indicators, and downloadable PDF report cards.

## Features

- Student, subject, and grade CRUD operations
- Dashboard with averages, pass rate, rankings, and subject performance
- Grades displayed and entered on a 20-point scale
- Transparent conversion to the backend's 100-point score format
- Search and responsive layouts
- Individual PDF report cards with:
  - assessment details and subject averages
  - credit-weighted overall average
  - French academic distinction
  - automatic pagination
- REST and SOAP services

## Screenshots

### Dashboard

![Scholar dashboard](docs/screenshots/dashboard.png)

### Students

![Student management](docs/screenshots/students.png)

### Subjects

![Subject management](docs/screenshots/subjects.png)

### Grades

![Grade management](docs/screenshots/grades.png)

## Technology Stack

### Frontend

- React 18
- Vite
- Lucide React
- jsPDF and jsPDF-AutoTable
- Responsive CSS

### Backend

- Java 17
- Jakarta EE
- JAX-RS REST services
- JAX-WS SOAP services
- Maven
- WildFly
- MySQL 8 or MariaDB

## Project Structure

```text
exam_react/
|-- backend/             Jakarta EE REST/SOAP application
|-- frontend/            React application
|-- docs/screenshots/    Application screenshots
|-- .gitignore
`-- README.md
```

## Prerequisites

- Node.js and npm
- JDK 17 or newer
- Maven 3.8 or newer
- WildFly 27 or newer
- MySQL 8 or a compatible MariaDB installation

## Backend Setup

Create the database:

```sql
CREATE DATABASE IF NOT EXISTS school_db;
```

Configure a WildFly datasource with:

```text
JNDI name:      java:/schoolDS
Connection URL: jdbc:mysql://localhost:3306/school_db
Driver:         mysql
```

Build the WAR:

```bash
cd backend
mvn clean package
```

Deploy the generated file to WildFly:

```text
backend/target/school-rest-jax-rs.war
```

The default REST base URL is:

```text
http://localhost:8080/school-rest-jax-rs/api
```

See [backend/README.md](backend/README.md) for complete WildFly, datasource,
REST, and SOAP configuration.

## Frontend Setup

Install the dependencies:

```bash
cd frontend
npm install
```

Copy the example environment configuration:

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Set the backend URL in `frontend/.env`:

```env
VITE_API_URL=http://localhost:8080/school-rest-jax-rs/api
```

Start the development server:

```bash
npm run dev
```

Open `http://localhost:5173`.

## API Resources

| Resource | REST endpoint |
| --- | --- |
| Students | `/api/students` |
| Subjects | `/api/subjects` |
| Scores | `/api/scores` |

SOAP WSDL documents are available after deployment:

```text
/StudentService?wsdl
/SubjectService?wsdl
/ScoreService?wsdl
```

## Validation

Run the report-card calculation tests:

```bash
cd frontend
npm test
```

Create a production build:

```bash
npm run build
```

Generate the multipage PDF quality-assurance fixture:

```bash
npm run qa:pdf
```
