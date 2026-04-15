# Connect - Mini Social Media App

A premium, modern social media application built with Node.js, Express, MongoDB, and Vanilla JavaScript.

## Features
- **User Authentication**: Secure registration and login using JWT and bcrypt.
- **Global Feed**: View posts from all users in real-time.
- **Post System**: Create posts, like/unlike, and view post timestamps.
- **Comment System**: Interactive comments on any post.
- **User Profiles**: View detailed profiles with bio, avatar, and post history.
- **Follow System**: Follow/unfollow users to build your network.
- **Modern UI**: Dark mode, glassmorphism, and fully responsive design.

## Tech Stack
- **Backend**: Node.js, Express.js
- **Database**: MongoDB (Mongoose ODM)
- **Frontend**: HTML5, CSS3 (Vanilla), JavaScript (Vanilla ES6+)
- **Auth**: JWT (JSON Web Tokens)

## Getting Started

### Prerequisites
- Node.js installed
- MongoDB installed and running locally

### Installation
1. Navigate to the project directory:
   ```bash
   cd social-app
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables in `.env`:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/socialapp
   JWT_SECRET=your_super_secret_jwt_key
   ```
4. Start the server:
   ```bash
   npm start
   ```

### Running the Frontend
Simply open `frontend/auth.html` or `frontend/index.html` in your browser. Since we are using Fetch API, ensure the backend server is running on `http://localhost:5000`.

## Project Structure
- `backend/`: API logic (routes, controllers, models, middleware)
- `frontend/`: UI files (HTML, CSS, JS)
- `uploads/`: Placeholder for image uploads
- `server.js`: Main entry point
