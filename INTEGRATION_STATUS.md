# Frontend-Backend-MongoDB Integration ✅ COMPLETE

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                    FRONTEND (React + TypeScript)                 │
│  - React Components                                              │
│  - Service Layer (API calls)                                     │
│  - State Management                                              │
│  - UI Components (Shadcn/UI + Lucide)                           │
├─────────────────────────────────────────────────────────────────┤
│                           ↓ HTTPS ↓                              │
├─────────────────────────────────────────────────────────────────┤
│               BACKEND (Node.js + Express)                        │
│  - REST API Endpoints                                            │
│  - Authentication (JWT)                                          │
│  - Business Logic                                                │
│  - Input Validation & Middleware                                 │
├─────────────────────────────────────────────────────────────────┤
│                           ↓ Mongoose ↓                           │
├─────────────────────────────────────────────────────────────────┤
│             MongoDB Atlas (Cloud Database)                       │
│  - 9 MongoDB Collections                                         │
│  - Indexed Queries                                               │
│  - TTL Indexes (auto-cleanup)                                    │
└─────────────────────────────────────────────────────────────────┘
```

## Files Created

### Frontend Services (`src/services/`)
```
✅ userService.ts          - User APIs
✅ complaintService.ts     - Complaint CRUD
✅ commentService.ts       - Comment management
✅ communityService.ts     - Community groups & posts
✅ notificationService.ts  - Notification management
✅ authService.ts          - Token & auth storage
✅ index.ts                - Services barrel export
```

### Backend Files (`backend/`)
```
✅ server.js               - Express server
✅ package.json            - Dependencies
✅ .env                    - Your MongoDB connection
✅ config/database.js      - MongoDB connection setup
✅ models/ (9 files)       - All database schemas
✅ controllers/ (6 files)  - Business logic
✅ routes/ (6 files)       - API endpoints
✅ middleware/             - Auth, validation, errors
✅ utils/                  - JWT, validators, logger
```

### Configuration Files
```
✅ .env                    - Updated to http://localhost:5000/api
✅ server.js               - All routes connected
✅ AuthSystem.tsx          - Updated to use backend APIs
✅ FRONTEND_INTEGRATION.md - Integration guide
✅ BACKEND_SETUP.md        - Backend documentation
```

## How Everything Works

### 1. Frontend Request Flow
```
User clicks button
    ↓
React Component renders
    ↓
User clicks "Login"
    ↓
AuthSystem.tsx calls loginUser()
    ↓
loginUser() calls apiFetch() from api.ts
    ↓
apiFetch() sends POST to http://localhost:5000/api/auth/login
    ↓
Request reaches backend Express server
```

### 2. Backend Processing Flow
```
Express receives POST /api/auth/login
    ↓
Route: authRoutes.js
    ↓
Controller: authController.login()
    ↓
Query MongoDB using User.findOne()
    ↓
Validate password with bcryptjs
    ↓
Generate JWT token
    ↓
Send response back to frontend
```

### 3. MongoDB Storage
```
User data → MongoDB Collection: "users"
Complaints → MongoDB Collection: "complaints"
Comments → MongoDB Collection: "comments"
etc...
```

## Starting Both Services

### Option 1: Separate Terminals (Recommended)

**Terminal 1 - Backend:**
```bash
cd backend
npm install  # (only first time)
npm run dev
```
Output:
```
✅ MongoDB Connected Successfully
🚀 Server running on http://localhost:5000
```

**Terminal 2 - Frontend:**
```bash
npm install  # (only first time)
npm run dev
```
Output:
```
  VITE v4.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  press h to show help
```

### Option 2: Concurrently (from root)
```bash
npm run dev:all  # If script is added to root package.json
```

## Testing the Integration

### Test 1: Backend Health Check
```
URL: http://localhost:5000/api/health

Expected:
{
  "status": "Backend is running",
  "timestamp": "2024-02-19T..."
}
```

### Test 2: Frontend Register
1. Open http://localhost:5173
2. Click "Register"
3. Fill form and submit
4. Should create user in MongoDB

### Test 3: Frontend Login
1. After registration, login with your credentials
2. Should authenticate and redirect
3. Check localStorage for tokens

### Test 4: Create Complaint
1. After login, go to Complaints
2. Click "New Complaint"
3. Fill form and submit
4. Should appear in MongoDB and on the page

## MongoDB Collections Schema

### users
```javascript
{
  _id: ObjectId,
  fullName: String,
  email: String (unique),
  mobile: String (unique),
  password: String (hashed),
  city: String,
  state: String,
  reputation: Number,
  totalComplaints: Number,
  role: String (citizen/official/admin),
  ...
}
```

### complaints
```javascript
{
  _id: ObjectId,
  complaintId: String (CMP00001),
  title: String,
  description: String,
  category: String,
  status: String (Open/In Progress/Resolved),
  votes: Number,
  createdBy: ObjectId (ref to users),
  ...
}
```

### Similar collections for:
- comments
- communitygroups
- communityposts
- postcomments
- votes
- notifications
- activitylogs

## API Endpoints Summary

### Authentication
```
POST   /api/auth/register           → Create user
POST   /api/auth/login              → Login user
POST   /api/auth/logout             → Logout
POST   /api/auth/refresh-token      → Refresh JWT
```

### Users
```
GET    /api/users/profile           → Get profile
PUT    /api/users/profile           → Update profile
GET    /api/users/leaderboard       → Get ranking
GET    /api/users/stats             → Get statistics
GET    /api/users/complaints        → Get user's complaints
GET    /api/users/activity-log      → Get activity
```

### Complaints
```
GET    /api/complaints              → Get all complaints
GET    /api/complaints/:id          → Get single complaint
POST   /api/complaints              → Create complaint
PUT    /api/complaints/:id          → Update complaint
DELETE /api/complaints/:id          → Delete complaint
POST   /api/complaints/:id/vote     → Vote on complaint
```

### Comments
```
GET    /api/comments/complaint/:id  → Get comments
POST   /api/comments/complaint/:id  → Create comment
PUT    /api/comments/:id            → Update comment
DELETE /api/comments/:id            → Delete comment
POST   /api/comments/:id/like       → Like comment
```

### Community
```
GET    /api/community/groups        → Get groups
POST   /api/community/groups        → Create group
POST   /api/community/groups/:id/join      → Join group
GET    /api/community/groups/:id/posts     → Get posts
POST   /api/community/groups/:id/posts     → Create post
```

### Notifications
```
GET    /api/notifications           → Get all
GET    /api/notifications/unread-count → Get unread count
PUT    /api/notifications/:id/read  → Mark as read
DELETE /api/notifications/:id       → Delete
```

## Data Flow Example: Login

```
1. User enters email & password in frontend form
   
2. handleLogin() in AuthSystem.tsx called
   
3. loginUser(email, password) from userService.ts
   
4. apiFetch('/auth/login', { method: 'POST', body: {...} })
   
5. HTTP POST sent to http://localhost:5000/api/auth/login
   
6. Backend receives at authRoutes.js
   
7. router.post('/login', loginMiddleware, authController.login)
   
8. authController.login():
   - Find user in MongoDB: User.findOne()
   - Verify password: bcryptjs.compare()
   - Generate JWT: jwt.sign()
   - Return {token, refreshToken, user}
   
9. Response goes back to frontend
   
10. Frontend stores: setAuthToken(token, refreshToken)
    
11. Frontend stores: setUserInfo(user)
    
12. Frontend redirects to dashboard
```

## Environment Variables

### Frontend (.env)
```
VITE_API_URL=http://localhost:5000/api
```

### Backend (.env)
```
MONGODB_URI=mongodb+srv://arshiamahajan2006_db_user:...@fixmycitycluster.cns5bzy.mongodb.net/?appName=fixmycitycluster
PORT=5000
NODE_ENV=development
JWT_SECRET=fixmycity_super_secret_jwt_key_2024_change_in_production_32chars
JWT_EXPIRE=7d
```

## Troubleshooting

### 1. CORS Error
**Problem:** "No 'Access-Control-Allow-Origin' header"
**Solution:**
- Check backend is running on localhost:5000
- Check frontend .env has correct VITE_API_URL
- Check backend CORS middleware in server.js

### 2. MongoDB Connection Error
**Problem:** "MongooseConnectionError"
**Solution:**
- Check MongoDB URI in backend/.env
- Check IP whitelist in MongoDB Atlas (Network Access)
- Verify MongoDB credentials are correct

### 3. Token Invalid Error
**Problem:** "Invalid or expired token"
**Solution:**
- Log out and log in again
- Clear localStorage and refresh
- Check JWT_SECRET in backend/.env

### 4. API Endpoint Not Found
**Problem:** "404 Not Found"
**Solution:**
- Check route path matches exactly
- Verify authMiddleware is applied correctly
- Check spelling of controller function names

## Next Features to Add

- [ ] File upload for complaint images
- [ ] Email notifications
- [ ] Real-time updates (WebSocket)
- [ ] Advanced filtering & search
- [ ] Pagination optimization
- [ ] Caching with React Query
- [ ] Image optimization
- [ ] Admin dashboard
- [ ] Analytics & reporting
- [ ] Mobile app (React Native)

## Security Checklist

- ✅ JWT authentication implemented
- ✅ Password hashing with bcryptjs
- ✅ CORS properly configured
- ✅ Input validation on backend
- ✅ HTTPOnly cookies ready (can enable)
- ✅ Rate limiting configured
- ✅ Error messages don't leak info

## Performance Notes

- Database indexes on frequently queried fields
- TTL indexes for auto-deletion of old data
- Pagination implemented (default: 10 items)
- Lazy loading in components
- Token refresh mechanism in place

## Deployment Notes

When deploying to production:
1. Update VITE_API_URL to production backend URL
2. Change JWT_SECRET to long random string
3. Enable HTTPS in production
4. Update MongoDB network access for production IP
5. Add rate limiting with stricter limits
6. Enable HPP (HTTP Parameter Pollution) protection
7. Add HTTPS only cookies

---

## Summary

✅ **Complete Integration** - Frontend, Backend, and MongoDB all connected
✅ **6 Service Modules** - All API operations covered
✅ **9 Database Models** - Comprehensive data schema
✅ **30+ API Endpoints** - Complete CRUD operations
✅ **Authentication** - JWT-based secure auth
✅ **Error Handling** - Global error middleware
✅ **Input Validation** - Backend validation layer
✅ **Logging** - Winston logger setup

**Status:** READY FOR TESTING & DEVELOPMENT 🎉

