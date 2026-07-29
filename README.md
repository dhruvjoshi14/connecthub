# ConnectHub - Full-Stack Social Networking App

ConnectHub is a lightweight, responsive social media platform. The frontend runs using Vite, and the backend is a modular, beginner-friendly REST API built with **Node.js, Express.js, and MongoDB (Mongoose)**.

---

## Project Structure

```text
ConnectHub/
├── backend/                  # Express.js backend application
│   ├── config/               # Database connection settings
│   │   └── db.js
│   ├── controllers/          # API route controllers (business logic)
│   │   ├── authController.js
│   │   ├── postController.js
│   │   ├── commentController.js
│   │   └── followController.js
│   ├── middleware/           # Protected routes (JWT authentication)
│   │   └── authMiddleware.js
│   ├── models/               # Mongoose schemas for collections
│   │   ├── User.js
│   │   ├── Post.js
│   │   └── Comment.js
│   ├── routes/               # API route definitions
│   │   ├── authRoutes.js
│   │   ├── postRoutes.js
│   │   ├── commentRoutes.js
│   │   └── followRoutes.js
│   ├── .env                  # Local environment configuration variables
│   ├── .env.example          # Environment template
│   ├── package.json          # Backend dependencies and run scripts
│   └── server.js             # Main server entry file
└── project/                  # Frontend Vite development workspace
    ├── css/                  # Frontend styling
    ├── js/                   # Frontend integration script
    └── index.html            # Main site markup
```

---

## Prerequisites

- [Node.js](https://nodejs.org/) installed (v16+ recommended).
- A [MongoDB Atlas](https://www.mongodb.com/products/platform/atlas-database) database cluster (or local MongoDB server).

---

## Installation & Setup

### 1. Configure Environment Variables
Inside the `backend/` directory, locate the `.env` file (or copy `.env.example` to `.env`) and add your MongoDB Atlas Connection URI and custom JWT secret key:

```env
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/connecthub?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_here
PORT=5000
```

### 2. Install Backend Dependencies
Open your terminal in the `backend/` folder and run:
```bash
cd backend
npm install
```

### 3. Run Backend Server
Start the Express server on port 5000:
```bash
npm start
```
*Upon successful connection, the terminal will print:*
```text
Server running on port 5000
MongoDB Connected: cluster0-shard-00-00.mongodb.net
```
> **Note:** If the database is empty, the server automatically seeds a default mock user (`dev@connecthub.com` / `password123`) which allows you to test follow/unfollow and comment features immediately.

### 4. Install Frontend Dependencies & Start dev server
Open a new terminal window in the `project/` directory:
```bash
cd project
npm install
npm run dev
```
Open the printed local URL (e.g., `http://localhost:5173`) in your web browser.

---

## API Routes Documentation

### Authentication (Public & Protected)
- `POST /api/auth/register` - Create a new account.
- `POST /api/auth/login` - Sign in to get JWT token.
- `GET /api/auth/me` (Protected) - Fetch logged-in user profile metrics.
- `GET /api/auth/users` (Protected) - Fetch other registered user profiles (for social interactions).

### Posts
- `GET /api/posts` (Public) - Retrieve chronological home feed.
- `GET /api/posts/:id` (Public) - Retrieve single post by ID.
- `POST /api/posts` (Protected) - Create new feed entry.
- `DELETE /api/posts/:id` (Protected) - Author-only delete post.

### Likes
- `POST /api/posts/:id/like` (Protected) - Like post.
- `POST /api/posts/:id/unlike` (Protected) - Revoke like.

### Comments
- `GET /api/comments/:postId` (Public) - Retrieve comment feed for a post.
- `POST /api/comments` (Protected) - Create a comment on a post.

### Follow / Unfollow
- `POST /api/follow/:userId` (Protected) - Follow another user.
- `POST /api/unfollow/:userId` (Protected) - Unfollow another user.

---

## Sample MongoDB Documents

Here is how data objects are structured in each collection:

### Users (`users` collection)
```json
{
  "_id": { "$oid": "60d5ec49f83ca5243c8b4567" },
  "name": "ConnectHub Developer",
  "email": "dev@connecthub.com",
  "password": "$2a$10$U9Vv1sNleW1g3hCtfq16AeV9z6.B5C1Y1xT9D4Z9S6P8B5q4a...",
  "bio": "The lead creator of ConnectHub. Follow me for updates and system news!",
  "followers": [
    { "$oid": "60d5ec49f83ca5243c8b4568" }
  ],
  "following": [],
  "createdAt": { "$date": "2026-07-22T09:42:00.000Z" },
  "updatedAt": { "$date": "2026-07-22T09:42:00.000Z" },
  "__v": 0
}
```

### Posts (`posts` collection)
```json
{
  "_id": { "$oid": "60d5ec49f83ca5243c8b4569" },
  "userId": { "$oid": "60d5ec49f83ca5243c8b4568" },
  "content": "Excited to welcome you all to the ConnectHub backend!",
  "likes": [
    { "$oid": "60d5ec49f83ca5243c8b4567" }
  ],
  "createdAt": { "$date": "2026-07-22T09:45:00.000Z" },
  "updatedAt": { "$date": "2026-07-22T09:45:00.000Z" },
  "__v": 0
}
```

### Comments (`comments` collection)
```json
{
  "_id": { "$oid": "60d5ec49f83ca5243c8b456b" },
  "postId": { "$oid": "60d5ec49f83ca5243c8b4569" },
  "userId": { "$oid": "60d5ec49f83ca5243c8b4567" },
  "comment": "Outstanding, let me know if you run into any issues!",
  "createdAt": { "$date": "2026-07-22T09:46:00.000Z" },
  "updatedAt": { "$date": "2026-07-22T09:46:00.000Z" },
  "__v": 0
}
```
