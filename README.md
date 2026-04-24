# 💰 TransactX Frontend - Smart Transaction Management UI

This is the **Frontend Client** for the TransactX Smart Transaction Management System. It is built using **Angular 17+ (Standalone Components)** and designed to provide a secure, seamless, and highly responsive user experience for managing financial transactions.

It pairs with the [TransactX Spring Boot Backend](https://github.com/ehsansid21/smart-transaction-system) to form a complete enterprise-grade full-stack application.

---

## ✨ Key Features & User Experience

*   **🎨 Modern Glassmorphism UI:** Built with custom CSS and Bootstrap 5, featuring sleek dark modes, vibrant gradients, and fluid micro-animations for a premium banking feel.
*   **🔐 Stateless JWT Authentication:** Fully integrated with the backend using HttpInterceptors that seamlessly attach Bearer tokens. Includes automatic auto-logout on token expiration or 403 Forbidden errors.
*   **🛡️ Route Guards (RBAC):** Angular `CanActivate` Route Guards physically prevent normal users from accessing Admin panels or protected routes.
*   **💸 Dynamic Currency Converter:** A real-time transfer portal where users can select foreign currencies (USD, EUR, GBP). The UI provides an instant estimated conversion preview before finalizing the transfer.
*   **📊 Advanced Transaction History:** A dedicated history portal with interactive date-range pickers and full-text search, seamlessly wired to high-performance backend filtering.
*   **🧑‍💼 Admin Dashboard:** A dedicated dashboard for Administrators to view all users across the platform, monitor global transactions, and perform safe "Soft Deactivations" of user accounts with instant UI updates.

---

## 🛠️ Tech Stack & Architecture

*   **Framework:** Angular 17 (Strict Mode enabled)
*   **Architecture:** Standalone Components (No NgModules)
*   **State Management:** Reactive programming using **RxJS** (`Observable`, `BehaviorSubject`, `tap`, `pipe`).
*   **Routing:** Angular Router with nested routes and guarded navigation.
*   **Styling:** Vanilla CSS3 (Custom Tokens) + Bootstrap 5 grid layout.

---

## 📂 Project Structure

```
src/app/
├── components/       # Reusable UI components (Navbar, Layout, Toasts)
├── guards/           # Route Guards (auth.guard.ts, admin.guard.ts)
├── interceptors/     # HTTP Interceptors (jwt.interceptor.ts)
├── models/           # TypeScript Interfaces & Types
├── pages/            # Main Page Views
│   ├── admin/        # Admin Dashboard
│   ├── dashboard/    # User Dashboard
│   ├── history/      # Filterable Transaction History
│   ├── login/        # Auth Pages
│   ├── register/     # Auth Pages
│   └── transfer/     # Multi-Currency Transfer Portal
└── services/         # Business Logic & API Communication
    ├── auth.service.ts
    ├── transaction.service.ts
    ├── user.service.ts
    └── toast.service.ts
```

---

## 🚀 Getting Started

### Prerequisites
*   [Docker Desktop](https://www.docker.com/products/docker-desktop) installed and running.
*   **Backend Repository:** Ensure you have cloned the [TransactX Backend](https://github.com/ehsansid21/smart-transaction-system) in a sibling directory (as referenced in the `docker-compose.yml`).

### 1. The Easy Way (Docker Compose)
The entire stack (Frontend + Backend + Database) can be launched with a single command from this directory:
```bash
docker-compose up --build
```
This will start the following services:
*   **Frontend:** http://localhost (served via Nginx)
*   **Backend:** http://localhost:8080
*   **Database:** MySQL 8.0 on port 3306

### 2. Manual Development Setup
If you want to run the frontend separately for active development:

**Install Dependencies:**
```bash
npm install
```

**Start the Development Server:**
```bash
ng serve
```
Navigate to `http://localhost:4200/`. The application will proxy `/api` calls to `http://localhost:8080` automatically via `proxy.conf.json`.

---

## 🔒 Security Implementations
*   **Token Isolation:** JWT tokens are stored securely and forcibly cleared upon logout.
*   **Interceptor Refresh:** Modified token storage keys to enforce global session invalidations during major security updates.
*   **UI Masking:** Sensitive data (like Admin balances) are safely masked on the frontend to prevent accidental shoulder-surfing or data leakage in public dashboard views.

---

## 🧑‍💻 Author
**Ehsan Siddiqui**
