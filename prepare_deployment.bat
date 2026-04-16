@echo off
echo 📦 Preparing Way2Vidyalaya Deployment Package (Windows)...

:: 1. Build Frontend
echo 🏗️ Building Frontend...
cd frontend
call npm install
call npm run build
cd ..

:: 2. Create Deploy Folder
echo 🗜️ Organizing Standalone Build...
if exist deployapril14 rd /s /q deployapril14
mkdir deployapril14
mkdir deployapril14\frontend
mkdir deployapril14\backend

:: Copy Standalone Frontend
xcopy /e /i frontend\.next\standalone deployapril14\frontend
xcopy /e /i frontend\public deployapril14\frontend\public
mkdir deployapril14\frontend\.next\static
xcopy /e /i frontend\.next\static deployapril14\frontend\.next\static

:: 3. Prepare Backend
echo 🚚 Organizing Backend...
xcopy /e /i backend\src deployapril14\backend\src
copy backend\package.json deployapril14\backend\
copy backend\.env deployapril14\backend\

:: 4. Add Unified Server
echo 🔗 Adding Unified Entry Point...
copy server_unified.js deployapril14\
copy backend\package.json deployapril14\package.json

echo.
echo ✅ Build complete!
echo Please go to 'deploy' folder and zip all contents.
echo Upload the resulting zip to your Hostinger public_html folder.
pause
