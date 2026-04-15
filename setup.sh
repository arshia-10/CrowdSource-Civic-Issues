#!/bin/bash
# Quick Start Script for FixMyCity
# This script helps you start both frontend and backend

echo "================================================"
echo "   🚀 FixMyCity - Frontend & Backend Setup"
echo "================================================"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

echo "✅ Node.js is installed: $(node -v)"
echo ""

# Backend Setup
echo "================================================"
echo "   BACKEND SETUP"
echo "================================================"
echo ""

cd backend

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing backend dependencies..."
    npm install
    echo "✅ Backend dependencies installed"
else
    echo "✅ Backend dependencies already installed"
fi

# Check .env file
if [ ! -f ".env" ]; then
    echo "⚠️ .env file not found in backend/"
    echo "❌ Please create .env file with MongoDB URI"
    exit 1
else
    echo "✅ .env file found"
fi

echo ""
echo "✅ Backend is ready!"
echo ""

# Frontend Setup
cd ..

echo "================================================"
echo "   FRONTEND SETUP"
echo "================================================"
echo ""

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing frontend dependencies..."
    npm install
    echo "✅ Frontend dependencies installed"
else
    echo "✅ Frontend dependencies already installed"
fi

# Check .env file
if [ ! -f ".env" ]; then
    echo "⚠️ .env file not found in frontend root"
    echo "⚠️ Creating .env with default values..."
    echo "VITE_API_URL=http://localhost:5000/api" > .env
    echo "✅ .env file created"
else
    echo "✅ .env file found"
fi

echo ""
echo "✅ Frontend is ready!"
echo ""

echo "================================================"
echo "   🎉 EVERYTHING IS READY!"
echo "================================================"
echo ""
echo "📝 To start both services, run in separate terminals:"
echo ""
echo "Terminal 1 (Backend):"
echo "  cd backend"
echo "  npm run dev"
echo ""
echo "Terminal 2 (Frontend):"
echo "  npm run dev"
echo ""
echo "Then open:"
echo "  Frontend: http://localhost:5173"
echo "  Backend:  http://localhost:5000/api/health"
echo ""
echo "✅ Happy coding! 🚀"
