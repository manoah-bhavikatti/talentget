# PlacementHub Backend Server

Backend API server for the Campus Placement Platform built with Express.js, TypeScript, and Prisma.

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Authentication**: JWT

## Prerequisites

1. **Node.js** (v18 or higher)
2. **PostgreSQL** (v14 or higher)

## Setup Instructions

### 1. Install Dependencies

```bash
cd server
npm install
```

### 2. Configure Environment

Copy the example environment file and update the values:

```bash
cp .env.example .env
```

Update `.env` with your database credentials:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/placement_hub?schema=public"
JWT_SECRET="your-super-secret-key"
```

### 3. Setup Database

If you don't have PostgreSQL running, you can use Docker:

```bash
docker run --name placement-db -e POSTGRES_PASSWORD=password -e POSTGRES_DB=placement_hub -p 5432:5432 -d postgres
```

### 4. Run Prisma Migrations

```bash
npm run db:push       # Push schema to database
npm run db:generate   # Generate Prisma Client
```

### 5. Seed Demo Data (Optional)

```bash
npm run db:seed
```

### 6. Start Development Server

```bash
npm run dev
```

Server will start at `http://localhost:5000`

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| POST | `/api/auth/demo-login` | Demo login (for testing) |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/change-password` | Change password |

### Drives
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/drives` | Get all drives |
| GET | `/api/drives/:id` | Get drive by ID |
| POST | `/api/drives` | Create new drive (Company) |
| PUT | `/api/drives/:id` | Update drive (Company) |
| DELETE | `/api/drives/:id` | Delete drive (Company) |
| GET | `/api/drives/company/my-drives` | Get company's drives |

### Applications
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/applications/apply` | Apply for drive (Student) |
| GET | `/api/applications/my-applications` | Get my applications (Student) |
| PATCH | `/api/applications/:id/withdraw` | Withdraw application (Student) |
| GET | `/api/applications/drive/:driveId` | Get drive applications (Company) |
| PATCH | `/api/applications/:id/status` | Update application status (Company) |

### Students
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/students/profile` | Get student profile |
| PUT | `/api/students/profile` | Update student profile |
| GET | `/api/students/college/students` | Get college students (College) |
| GET | `/api/students/college/stats` | Get placement stats (College) |

### Notifications
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/notifications` | Get notifications |
| PATCH | `/api/notifications/:id/read` | Mark as read |
| PATCH | `/api/notifications/read-all` | Mark all as read |

## Demo Credentials

After seeding, use these credentials:

| Role | Email | Password |
|------|-------|----------|
| Student | demo_student@placementhub.in | demo123 |
| College | demo_college@placementhub.in | demo123 |
| Company | demo_company@placementhub.in | demo123 |

## Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run db:generate  # Generate Prisma Client
npm run db:push      # Push schema to database
npm run db:migrate   # Run migrations
npm run db:studio    # Open Prisma Studio
npm run db:seed      # Seed demo data
```

## Project Structure

```
server/
├── prisma/
│   ├── schema.prisma      # Database schema
│   └── seed.ts            # Seed script
├── src/
│   ├── config/            # Configuration files
│   ├── controllers/       # Route handlers
│   ├── middleware/        # Express middleware
│   ├── routes/            # API routes
│   ├── services/          # Business logic
│   ├── utils/             # Utility functions
│   └── index.ts           # Entry point
├── .env                   # Environment variables
├── package.json
└── tsconfig.json
```
