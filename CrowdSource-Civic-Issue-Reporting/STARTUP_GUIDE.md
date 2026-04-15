# FixMyCity - Complete Startup Guide

## 🚀 Quick Start (Recommended)

### Option 1: Windows Users (Easiest)
Double-click the file: `run-all.bat`

This will automatically open:
- Backend on: **http://localhost:5000**
- Frontend on: **http://localhost:3001**

---

## 📋 Manual Startup (if run-all.bat doesn't work)

### Step 1: Start Backend Server
Open a new Terminal and run:

```bash
cd backend
npm run dev
```

**Expected Output:**
```
🔄 Attempting MongoDB connection...
📍 Cluster: fixmycitycluster.cns5bzy.mongodb.net
🚀 Server running on http://localhost:5000
📡 API Base: http://localhost:5000/api
✅ MongoDB Connected Successfully
🗄️ Database: fixmycity
```

### Step 2: Start Frontend Server (NEW Terminal)
Open another Terminal and run:

```bash
npm run dev
```

**Expected Output:**
```
VITE v6.3.6 ready in 580 ms
➜  Local:   http://localhost:3001/
```

---

## 🧪 Verify Everything is Working

### Option A: Use Debug Panel
1. Open `debug.html` in your browser
2. Click "Check Backend"
3. If green ✅ appears, backend is working
4. Click "Test Register" to test the API

### Option B: Manual Check

**Check Backend:**
```
http://localhost:5000/api/health
```

**Should return:**
```json
{
  "status": "Backend is running",
  "timestamp": "2026-02-19T13:55:33.000Z"
}
```

---

## ❌ Troubleshooting

### "failed to fetch" Error When Signing Up

**Cause:** Backend is not running

**Solution:**
1. Check Terminal 1 - Is backend running?
2. If not, go to backend folder and run: `npm run dev`
3. Wait 5-10 seconds for MongoDB to connect
4. Try signing up again

### Backend shows "MongoDB Connection Failed"

**This is NORMAL during startup!** MongoDB takes 5-10 seconds to connect.

**Solution:**
- Just wait 10 seconds and try again
- The server will keep trying to connect

### MongoDB Connection Timeout

**Check MongoDB Atlas:**
1. Go to https://cloud.mongodb.com
2. Click "Databases" 
3. Verify `fixmycitycluster` shows **"Active"** (green)
4. If paused, click **"Resume"**
5. Go to "Network Access" and verify your IP is whitelisted

---

## ✅ Full Development Workflow

### 1. Both Servers Running?
- Terminal 1: Backend `npm run dev` (Port 5000)
- Terminal 2: Frontend `npm run dev` (Port 3001)

### 2. Open Browser
- Frontend: **http://localhost:3001**
- Debug:     **file:///{PATH}/debug.html**

### 3. Test Registration
- Open Frontend
- Go to "Register" tab
- Fill in:
  - Name: Any name
  - Email: your@email.com
  - Mobile: 9876543210
  - Password: Test@12345
  - Confirm: Test@12345
- Click "Create Account"

### 4. Verify Data in MongoDB
- Go to https://cloud.mongodb.com
- Navigate to Collections
- Check `fixmycity` database
- You should see a new document in `users` collection

---

## 📝 Default Test Credentials (After Registration)

```
Email: your@email.com
Password: Test@12345
```

---

## ⚠️ Common Issues

| Issue | Solution |
|-------|----------|
| "Port 5000 already in use" | Kill the process: `lsof -ti:5000 \| xargs kill -9` (Mac/Linux) |
| "Port 3001 already in use" | Frontend will try port 3002, 3003, etc. |
| "Cannot find module" | Run `npm install` in backend folder |
| API returns 500 | Check backend terminal for error messages |
| CORS error | Backend CORS is configured for localhost:3001 |

---

## 🔗 Important URLs

| Component | URL |
|-----------|-----|
| Frontend | http://localhost:3001 |
| Backend | http://localhost:5000 |
| API Base | http://localhost:5000/api |
| Health Check | http://localhost:5000/api/health |
| Debug Panel | file:///{your-path}/debug.html |
| MongoDB Atlas | https://cloud.mongodb.com |

---

## 📋 API Endpoints Available

```
POST   /api/auth/register          - Create new account
POST   /api/auth/login             - Login to account
GET    /api/users/profile          - Get user profile
POST   /api/complaints             - Create complaint
GET    /api/complaints             - Get all complaints
POST   /api/community/groups       - Create community group
GET    /api/notifications          - Get notifications
```

---

## 🆘 Still Having Issues?

1. **Check Backend Terminal** - Look for error messages
2. **Check Browser Console** - Press F12 → Console tab
3. **Try Debug Panel** - Open debug.html and test endpoints
4. **Check Logs** - Backend creates logs in `backend/logs/combined.log`
5. **Restart Both Servers** - Sometimes a fresh start fixes things

---

**Happy coding! 🎉**
