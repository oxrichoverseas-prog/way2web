const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

// 1. Load environment variables
require('dotenv').config();

const backendExpressPath = path.join(__dirname, 'backend', 'src', 'server.js');
const frontendNextPath = path.join(__dirname, 'frontend', 'server.js');

console.log('🚀 Starting Unified Production Server for Way2Vidyalaya...');

// --- Start Backend (Express) ---
const startBackend = () => {
    console.log('📡 Starting Backend Service on port 5005...');
    const backend = spawn('node', [backendExpressPath], {
        env: { ...process.env, PORT: '5005', NODE_ENV: 'production' },
        stdio: 'inherit',
        shell: true
    });

    backend.on('error', (err) => {
        console.error('❌ Failed to start Backend:', err);
    });

    backend.on('exit', (code) => {
        console.log(`⚠️ Backend exited with code ${code}. Restarting...`);
        setTimeout(startBackend, 5000);
    });

    return backend;
};

// --- Start Frontend (Next.js Standalone) ---
const startFrontend = () => {
    console.log('🌐 Starting Frontend Service on port 3000...');
    const frontend = spawn('node', [frontendNextPath], {
        env: { ...process.env, PORT: '3000', NODE_ENV: 'production', HOSTNAME: 'localhost' },
        stdio: 'inherit',
        shell: true
    });

    frontend.on('error', (err) => {
        console.error('❌ Failed to start Frontend:', err);
    });

    frontend.on('exit', (code) => {
        console.log(`⚠️ Frontend exited with code ${code}. Restarting...`);
        setTimeout(startFrontend, 5000);
    });

    return frontend;
};

// Start both
const backendProcess = startBackend();
const frontendProcess = startFrontend();

// Handle graceful shutdown
process.on('SIGINT', () => {
    console.log('🛑 Shutting down server...');
    backendProcess.kill();
    frontendProcess.kill();
    process.exit();
});
