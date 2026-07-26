# School REST & SOAP API

A Jakarta EE application exposing REST (JAX-RS) and SOAP (JAX-WS) endpoints for managing students, subjects, and scores. Built with Java 17, deployed on WildFly, backed by MySQL.

---

## Tech Stack

- Java 17
- Jakarta EE (CDI, JAX-RS, JAX-WS, Servlet)
- MySQL 8
- WildFly (application server)
- Maven

---

## Prerequisites

- JDK 17+
- Maven 3.8+
- MySQL 8
- WildFly 27+ with the MySQL JDBC driver deployed as a module

---

## Setup

### 1. Create the database

Only this line is needed before deploying -- the app creates all tables automatically on first startup:

```sql
CREATE DATABASE IF NOT EXISTS school_db;
```

Run it in your MySQL client:

```sql
CREATE DATABASE IF NOT EXISTS school_db;
```

### 2. Configure the datasource on WildFly

Add a datasource named `schoolDS` to your WildFly configuration (via the admin console or `standalone.xml`):

```xml
<datasource ="java:/schoolDS" pool-name="schoolDS" enabled="true">
    <connection-url>jdbc:mysql://localhost:3306/school_db</connection-url>
    <driver>mysql</driver>
    <security>
        <user-name>root</user-name>
        <password>your_password</password>
    </security>
</datasource>
```

### 3. Build

```bash
mvn clean package
```

### 4. Deploy

Copy the generated WAR to WildFly's deployments folder:

```bash
cp target/school-rest-jax-rs.war $WILDFLY_HOME/standalone/deployments/
```

Or deploy via the WildFly admin console at `http://localhost:9990`.

---

## REST API

Base URL: `http://localhost:8080/school-rest-jax-rs/api`

### Students

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/students` | Get all students |
| GET | `/students/{id}` | Get student by ID |
| POST | `/students` | Create a student |
| PUT | `/students/{id}` | Update a student |
| DELETE | `/students/{id}` | Delete a student |

**POST/PUT body:**

```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@example.com",
  "dateOfBirth": "2000-01-15"
}
```

---

### Subjects

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/subjects` | Get all subjects |
| GET | `/subjects/{id}` | Get subject by ID |
| POST | `/subjects` | Create a subject |
| PUT | `/subjects/{id}` | Update a subject |
| DELETE | `/subjects/{id}` | Delete a subject |

**POST/PUT body:**

```json
{
  "name": "Mathematics",
  "code": "MATH101",
  "description": "Introduction to Mathematics",
  "credits": 3
}
```

---

### Scores

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/scores` | Get all scores |
| GET | `/scores/{id}` | Get score by ID |
| GET | `/scores/student/{studentId}` | Get scores by student |
| GET | `/scores/subject/{subjectId}` | Get scores by subject |
| POST | `/scores` | Create a score |
| PUT | `/scores/{id}` | Update a score |
| DELETE | `/scores/{id}` | Delete a score |

**POST/PUT body:**

```json
{
  "studentId": 1,
  "subjectId": 1,
  "score": 85.5,
  "examDate": "2026-01-15",
  "examType": "MIDTERM"
}
```

---

## SOAP Services

WSDL endpoints are available after deployment at:

| Service | WSDL URL |
|---------|----------|
| StudentService | `http://localhost:8080/school-rest-jax-rs/StudentService?wsdl` |
| SubjectService | `http://localhost:8080/school-rest-jax-rs/SubjectService?wsdl` |
| ScoreService | `http://localhost:8080/school-rest-jax-rs/ScoreService?wsdl` |

---

## Database

The app automatically creates all tables and inserts sample data on first startup. No manual SQL import needed beyond creating the database.

Tables created:
- `students`
- `subjects`
- `scores`

Sample data includes 2 students, 2 subjects, and 2 scores so you can test endpoints immediately after deployment.
