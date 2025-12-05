# Visa Management Portal - Backend API

Express.js backend with PostgreSQL database for the Visa Management Portal.

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

### Installation

1. **Install dependencies**
```bash
cd backend
npm install
```

2. **Setup PostgreSQL Database**
```bash
# Login to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE visa_portal;

# Exit psql
\q
```

3. **Configure Environment Variables**
```bash
# Copy example env file
cp .env.example .env

# Edit .env and update your database credentials
```

4. **Run Database Migrations**
```bash
npm run migrate
```

5. **Seed Database (Optional)**
```bash
npm run seed
```

This creates:
- HR User: `hr@visaportal.com` / `admin123`
- Employee User: `john.doe@example.com` / `emp123`

6. **Start Development Server**
```bash
npm run dev
```

Server will start on `http://localhost:5000`

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/
│   │   └── database.js          # PostgreSQL connection
│   ├── controllers/
│   │   ├── authController.js    # Authentication logic
│   │   ├── employeeController.js
│   │   ├── documentController.js
│   │   └── notificationController.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── employees.js
│   │   ├── documents.js
│   │   ├── notifications.js
│   │   └── workflow.js
│   ├── middleware/
│   │   ├── auth.js              # JWT authentication
│   │   ├── errorHandler.js      # Global error handler
│   │   ├── rateLimiter.js       # Rate limiting
│   │   └── upload.js            # File upload (multer)
│   ├── database/
│   │   ├── migrations/
│   │   │   └── 001_create_tables.sql
│   │   ├── migrate.js
│   │   └── seed.js
│   ├── utils/
│   │   ├── validation.js        # Joi validation schemas
│   │   └── email.js             # Email service
│   └── app.js                   # Express app setup
├── uploads/                     # File uploads directory
├── server.js                    # Server entry point
├── .env.example                 # Environment variables template
├── .gitignore
├── package.json
└── README.md
```

## 🔌 API Endpoints

### Authentication
```
POST   /api/auth/login          # Login (HR/Employee)
POST   /api/auth/logout         # Logout
GET    /api/auth/session        # Get current session
POST   /api/auth/refresh        # Refresh token
```

### Employees
```
GET    /api/employees           # List all employees (HR only)
GET    /api/employees/:id       # Get employee details
POST   /api/employees           # Create employee (HR only)
PUT    /api/employees/:id       # Update employee
DELETE /api/employees/:id       # Delete employee (HR only)
```

### Documents
```
POST   /api/documents/upload    # Upload document
GET    /api/documents/:id       # Get document
PUT    /api/documents/:id/review # Review document (HR only)
DELETE /api/documents/:id       # Delete document
```

### Notifications
```
GET    /api/notifications/employee/:id  # Get employee notifications
GET    /api/notifications/hr            # Get HR notifications
PUT    /api/notifications/:id/read      # Mark as read
DELETE /api/notifications/:id           # Delete notification
```

### Workflow
```
POST   /api/workflow/pre-arrival/documents
POST   /api/workflow/in-country/arrival/:id
POST   /api/workflow/finalization/contract/:id
... (see full API documentation)
```

## 🔐 Authentication

The API uses JWT (JSON Web Tokens) for authentication.

**Login Request:**
```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "hr@visaportal.com",
  "password": "admin123"
}
```

**Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "hr@visaportal.com",
    "role": "hr",
    "name": "HR Manager"
  }
}
```

**Using the Token:**
```bash
GET /api/employees
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## 📤 File Upload

Files are uploaded to `uploads/documents/{employeeId}/` directory.

**Upload Request:**
```bash
POST /api/documents/upload
Authorization: Bearer {token}
Content-Type: multipart/form-data

file: [binary file data]
employeeId: 1
documentType: passport
```

**Allowed File Types:**
- Images: JPEG, PNG, JPG
- Documents: PDF

**Max File Size:** 10MB

## 🗄️ Database Schema

The database consists of 15 tables:

1. **users** - Authentication & roles
2. **employees** - Core employee data
3. **passport_details** - Passport information
4. **documents** - File metadata
5. **pre_arrival_stage** - Pre-arrival workflow
6. **diso_portal_info** - DISO portal details
7. **in_country_stage** - In-country workflow
8. **arrival_details** - Arrival information
9. **medical_appointments** - Medical scheduling
10. **biometric_details** - Biometric submission
11. **finalization_stage** - Finalization workflow
12. **employment_contracts** - Contract details
13. **notifications** - Employee notifications
14. **hr_notifications** - HR notifications
15. **audit_logs** - Activity tracking

## 🛠️ Development

### Run in Development Mode
```bash
npm run dev
```

### Run Tests
```bash
npm test
```

### Database Commands
```bash
# Run migrations
npm run migrate

# Seed database
npm run seed

# Reset database (drop all tables and recreate)
psql -U postgres -d visa_portal -f src/database/migrations/001_create_tables.sql
```

## 🔒 Security Features

- ✅ Password hashing with bcrypt
- ✅ JWT authentication
- ✅ Rate limiting
- ✅ CORS protection
- ✅ Helmet security headers
- ✅ Input validation
- ✅ SQL injection prevention
- ✅ File upload validation

## 📝 Environment Variables

See `.env.example` for all available configuration options.

Key variables:
- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` - Database config
- `JWT_SECRET` - JWT signing secret
- `PORT` - Server port (default: 5000)
- `FRONTEND_URL` - Frontend URL for CORS

## 🚢 Production Deployment

1. Set `NODE_ENV=production`
2. Use strong JWT secrets
3. Configure proper database credentials
4. Setup file storage (S3/Azure) instead of local filesystem
5. Enable HTTPS
6. Configure proper CORS origins
7. Setup monitoring and logging

## 📞 Support

For issues or questions, please contact the development team.

## 📄 License

MIT
