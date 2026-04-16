# Way2Vidyalaya - Installation & Deployment Guide

## Prerequisites

- Node.js 18+
- PostgreSQL 14+
- Python 3.10+
- Flutter 3.10+
- Redis (optional, for queue system)
- npm or yarn

---

## 1. Backend Setup

```bash
cd way2vidyalaya/backend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env with your credentials
# - Database credentials
# - JWT secret
# - Razorpay / Stripe keys

# Create PostgreSQL database
psql -U postgres -c "CREATE DATABASE way2vidyalaya;"

# Run database schema (optional - Sequelize auto-syncs)
psql -U postgres -d way2vidyalaya -f ../database/schema.sql

# Seed sample data
npm run db:seed

# Start development server
npm run dev

# Production
npm start
```

Backend runs at: http://localhost:5000

### Default Admin Credentials
- Email: admin@way2vidyalaya.com
- Password: Admin@123

---

## 2. Frontend Setup

```bash
cd way2vidyalaya/frontend

# Install dependencies
npm install

# Create .env.local
echo "NEXT_PUBLIC_API_URL=http://localhost:5000/api" > .env.local

# Start development server
npm run dev

# Build for production
npm run build
npm start
```

Frontend runs at: http://localhost:3000

---

## 3. Mobile App Setup (Flutter)

```bash
cd way2vidyalaya/mobile

# Get dependencies
flutter pub get

# Update API URL in lib/services/auth_service.dart
# Change baseUrl to your backend URL

# Run on Android
flutter run -d android

# Run on iOS
flutter run -d ios

# Build APK
flutter build apk --release

# Build iOS
flutter build ios --release
```

---

## 4. Python Automation Setup

```bash
cd way2vidyalaya/automation

# Create virtual environment
python -m venv venv
source venv/bin/activate  # Linux/Mac
venv\Scripts\activate     # Windows

# Install dependencies
pip install -r requirements.txt

# Install Playwright browsers
playwright install chromium

# Run bot
python bot.py
```

---

## 5. AAPanel Deployment

### Server Setup
1. Install AAPanel
2. Install Node.js 18+
3. Install PostgreSQL 14+
4. Install Python 3.10+
5. Install Nginx

### Backend Deployment
```bash
# Upload backend folder to server
scp -r backend/ user@server:/www/way2vidyalaya/backend/

# Install dependencies
cd /www/way2vidyalaya/backend
npm install --production

# Setup PM2
npm install -g pm2
pm2 start src/server.js --name way2vidyalaya-api
pm2 save
pm2 startup
```

### Frontend Deployment
```bash
# Build locally or on server
cd frontend
npm run build

# Upload .next, public, package.json to server
pm2 start npm --name way2vidyalaya-web -- start
```

### Nginx Configuration
```nginx
server {
    listen 80;
    server_name way2vidyalaya.com;

    # Frontend
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # API
    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # Uploads
    location /uploads {
        alias /www/way2vidyalaya/backend/uploads;
    }
}
```

### SSL (Let's Encrypt)
```bash
certbot --nginx -d way2vidyalaya.com
```

---

## Project Structure

```
way2vidyalaya/
├── backend/
│   ├── src/
│   │   ├── config/         # Database, env config
│   │   ├── controllers/    # Route handlers
│   │   ├── middleware/      # Auth, upload middleware
│   │   ├── models/          # Sequelize models
│   │   ├── routes/          # API routes
│   │   └── server.js        # Express entry point
│   ├── uploads/             # File storage
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── app/             # Next.js pages
│   │   ├── components/      # React components
│   │   └── lib/             # Utilities
│   └── package.json
├── mobile/
│   ├── lib/
│   │   ├── screens/         # Flutter screens
│   │   ├── services/        # API services
│   │   └── main.dart        # App entry point
│   └── pubspec.yaml
├── automation/
│   ├── bot.py               # AI automation bot
│   └── requirements.txt
├── database/
│   └── schema.sql           # PostgreSQL schema
└── docs/
    └── INSTALLATION.md       # This file
```

## API Endpoints Summary

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Student registration |
| POST | /api/auth/login | Student login |
| POST | /api/auth/admin/login | Admin login |
| GET | /api/auth/profile | Get profile |
| GET | /api/universities | List universities |
| GET | /api/universities/:id | University details |
| GET | /api/universities/featured | Featured list |
| POST | /api/applications | Create application |
| GET | /api/applications/my | My applications |
| POST | /api/applications/:id/submit | Submit application |
| GET | /api/cart | Get cart |
| POST | /api/cart | Add to cart |
| DELETE | /api/cart/:id | Remove from cart |
| POST | /api/payments/razorpay/create | Create Razorpay order |
| POST | /api/payments/razorpay/verify | Verify Razorpay |
| POST | /api/payments/stripe/create | Create Stripe session |
| POST | /api/documents/upload | Upload document |
| GET | /api/documents/my | My documents |
| GET | /api/crm/leads | CRM leads |
| POST | /api/crm/leads | Create lead |
| GET | /api/admin/dashboard | Admin dashboard |
| GET | /api/admin/students | List students |
