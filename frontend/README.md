# ApexMotors: Full-Stack Car Dealership Inventory System

ApexMotors is an enterprise-grade, role-based Car Dealership Inventory System built from the ground up utilizing a strict Test-Driven Development (TDD) engineering workflow. The platform empowers regular consumers to seamlessly browse, search, and purchase premium vehicles, while strictly isolating administrative lifecycle capabilities (adding, updating, restocking, and deleting inventory items) to authenticated administrators via cryptographically signed JSON Web Tokens (JWT).

---

## 🚀 Tech Stack Matrix

### Backend Core Architecture
* **Framework:** Java Spring Boot 3.x
* **Security Layer:** Spring Security & Stateless JWT Interceptors
* **Data Access:** Spring Data JPA / Hibernate ORM
* **Persistent Layer:** SQLite Database Core (Persistent Production Profile)
* **Testing Suite Engine:** JUnit 5, Mockito, AssertJ (Red-Green-Refactor coverage)

### Frontend Engine
* **Framework:** React 18+ (Vite Single Page Application Engine)
* **Styling & Layout:** Tailwind CSS 3.x (Responsive Grid Mechanics)
* **Component Architecture:** Functional modular state architecture with Lucide Icons

---

## 🛠️ Local System Installation & Startup Setup

Ensure you have Java JDK 17+ and Node.js v18+ installed on your system before proceeding.

### 1. Bootstrapping the Backend API Service
Navigate to the backend system directory to execute tests and initiate the engine:
```bash
cd backend
# Run the complete test suite to verify all green states
./mvnw clean test
# Launch the local application server instance
./mvnw spring-boot:run


## 🛠️ Local System Installation & Startup Setup

Ensure you have Java JDK 17+ and Node.js v18+ installed on your system before proceeding.

### 1. Bootstrapping the Backend API Service
Navigate to the backend system directory to execute tests and initiate the engine:
```bash
cd backend
# Run the complete test suite to verify all green states
./mvnw clean test
# Launch the local application server instance
./mvnw spring-boot:run

🗄️ Database Administration & Inspection Console:

Console URL: http://localhost:8080/h2-console

JDBC URL: jdbc:h2:mem:testdb (or your configured persistent SQLite file path string)

Username: sa

Password: (Leave blank or use your configured properties key)


2.Bootstrapping the Frontend Client Dashboard

cd frontend
# Install node module package arrays
npm install
# Start the Vite local development pipeline
npm run dev