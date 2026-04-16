#!/bin/bash

# Way2Vidyalaya Deployment Packager
echo "📦 Preparing Way2Vidyalaya Deployment Package..."

# 1. Build Frontend
echo "🏗️ Building Frontend..."
cd frontend
npm install
npm run build
cd ..

# 2. Extract Standalone Build
echo "🗜️ Organizing Standalone Build..."
mkdir -p deploy/frontend
cp -r frontend/.next/standalone/* deploy/frontend/
cp -r frontend/public deploy/frontend/
cp -r frontend/.next/static deploy/frontend/.next/

# 3. Prepare Backend
echo "🚚 Organizing Backend..."
mkdir -p deploy/backend
cp -r backend/src deploy/backend/
cp backend/package.json deploy/backend/
cp backend/.env deploy/backend/ # Note: User should update this for production

# 4. Add Unified Server
echo "🔗 Adding Unified Entry Point..."
cp server_unified.js deploy/
cp backend/package.json deploy/ # To provide dependencies if needed
echo "dotenv" >> deploy/requirements.txt # Reminder

# 5. Create Zip
echo "🤐 Creating way2vidyalaya_deployment.zip..."
cd deploy
zip -r ../way2vidyalaya_deployment.zip .
cd ..

echo "✅ Done! Please upload 'way2vidyalaya_deployment.zip' to your Hostinger public_html folder."
