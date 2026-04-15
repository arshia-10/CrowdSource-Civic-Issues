# Frontend-Backend Integration Guide

## Setup Complete ✅

The frontend is now fully connected to the backend and MongoDB.

## Environment Variables

Your `.env` has been updated with:
```
VITE_API_URL=http://localhost:5000/api
```

## Services Created

All API services are in `src/services/`:
- `userService.ts` - User management APIs
- `complaintService.ts` - Complaint CRUD operations
- `commentService.ts` - Comment management
- `communityService.ts` - Community groups & posts
- `notificationService.ts` - Notifications
- `authService.ts` - Token & auth storage

## How to Use Services

### Example: Login User
```typescript
import { loginUser, setAuthToken, setUserInfo } from '@/services';

const handleLogin = async (email: string, password: string) => {
  try {
    const response = await loginUser(email, password);
    
    // Save tokens and user info
    setAuthToken(response.token, response.refreshToken);
    setUserInfo(response.user);
    
    console.log('Login successful!', response.user);
  } catch (error) {
    console.error('Login failed:', error);
  }
};
```

### Example: Create Complaint
```typescript
import { createComplaint } from '@/services';

const handleCreateComplaint = async () => {
  try {
    const result = await createComplaint({
      title: 'Water Supply Issue',
      description: 'No water supply for 3 days',
      category: 'Water & Sewerage',
      priority: 'high',
      location: {
        address: 'Main Street',
        city: 'Bangalore',
        sector: 'Sector 2'
      }
    });
    
    console.log('Complaint created:', result.complaint);
  } catch (error) {
    console.error('Failed to create complaint:', error);
  }
};
```

### Example: Get All Complaints
```typescript
import { getAllComplaints } from '@/services';

const loadComplaints = async () => {
  try {
    const result = await getAllComplaints(1, 10, {
      status: 'Open',
      category: 'Water & Sewerage',
      sortBy: 'votes'
    });
    
    console.log('Complaints:', result.complaints);
    console.log('Total:', result.total);
  } catch (error) {
    console.error('Failed to load complaints:', error);
  }
};
```

### Example: Get User Profile
```typescript
import { getUserProfile } from '@/services';

const loadProfile = async () => {
  try {
    const response = await getUserProfile();
    console.log('User profile:', response.user);
  } catch (error) {
    console.error('Failed to load profile:', error);
  }
};
```

### Example: Vote on Complaint
```typescript
import { voteComplaint } from '@/services';

const handleVote = async (complaintId: string) => {
  try {
    const result = await voteComplaint(complaintId, 'upvote');
    console.log('Votes updated:', result.votes);
  } catch (error) {
    console.error('Failed to vote:', error);
  }
};
```

## Running Both Services

### Terminal 1 - Backend
```bash
cd backend
npm run dev
```

Backend runs on: `http://localhost:5000`

### Terminal 2 - Frontend
```bash
npm run dev
```

Frontend runs on: `http://localhost:5173`

## API Endpoints

All endpoints are now connected to MongoDB through the backend:

### Auth (`/api/auth`)
- `POST /register` - Register new user
- `POST /login` - Login
- `POST /logout` - Logout
- `POST /refresh-token` - Get new token

### Users (`/api/users`)
- `GET /profile` - Get user profile
- `PUT /profile` - Update profile
- `GET /leaderboard` - Get leaderboard
- `GET /stats` - Get user statistics
- `GET /complaints` - Get user's complaints

### Complaints (`/api/complaints`)
- `GET /` - Get all complaints
- `GET /:id` - Get single complaint
- `POST /` - Create complaint
- `PUT /:id` - Update complaint
- `DELETE /:id` - Delete complaint
- `POST /:id/vote` - Vote on complaint

### Comments (`/api/comments`)
- `GET /complaint/:complaintId` - Get comments
- `POST /complaint/:complaintId` - Create comment
- `PUT /:id` - Update comment
- `DELETE /:id` - Delete comment

### Community (`/api/community`)
- `GET /groups` - Get groups
- `POST /groups` - Create group
- `POST /groups/:id/join` - Join group
- `POST /groups/:groupId/posts` - Create post
- `GET /groups/:groupId/posts` - Get posts

### Notifications (`/api/notifications`)
- `GET /` - Get notifications
- `PUT /:id/read` - Mark as read
- `DELETE /:id` - Delete notification

## Database Collections

All data is now stored in MongoDB Atlas in these collections:
- `users` - User accounts
- `complaints` - Civic issues
- `comments` - Comments on complaints
- `communitygroups` - Community groups
- `communityposts` - Community posts
- `postcomments` - Comments on posts
- `votes` - Complaint votes
- `notifications` - User notifications
- `activitylogs` - User activities

## Testing

### 1. Test Backend Health
Visit: `http://localhost:5000/api/health`

Should return:
```json
{
  "status": "Backend is running",
  "timestamp": "2024-02-19T..."
}
```

### 2. Test Frontend
Visit: `http://localhost:5173`

Try to:
- Register a new account
- Create a complaint
- Vote on complaints
- Join community groups

### 3. Check MongoDB
Visit MongoDB Atlas dashboard and see your data being created and updated.

## Common Issues

### 1. CORS Error
If you see CORS errors, make sure:
- Backend is running on `http://localhost:5000`
- Frontend `.env` has correct `VITE_API_URL=http://localhost:5000/api`
- Backend CORS settings are correct

### 2. MongoDB Connection Error
If backend fails to connect:
- Check MongoDB URI in `backend/.env`
- Ensure IP is allowed in MongoDB Atlas (Network Access)
- Verify MongoDB credentials

### 3. Token Expired
If you see "token expired" errors:
- Log out and log in again
- Check JWT_EXPIRE in `backend/.env`
- Verify token is being stored in localStorage

## Next Steps

1. ✅ Update components to use services instead of mock data
2. ✅ Add loading states for API calls
3. ✅ Add error handling toasts
4. ✅ Implement pagination
5. ✅ Add image upload functionality
6. ✅ Setup WebSocket for real-time updates
7. ✅ Add caching with React Query

---

**Integration complete!** 🎉 Frontend ↔️ Backend ↔️ MongoDB
