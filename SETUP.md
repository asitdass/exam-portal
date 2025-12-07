# Step-by-Step Setup Guide

Follow these steps to set up and run the Exam Portal project.

## Prerequisites

Before starting, ensure you have the following installed:

- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **npm** (comes with Node.js) or **yarn**
- **MongoDB** - Either:
  - Local MongoDB installation, OR
  - MongoDB Atlas account (free tier available) - [Sign up](https://www.mongodb.com/cloud/atlas)

## Step 1: Clone/Navigate to Project

If you haven't already, navigate to the project directory:

```bash
cd /Users/macofard/personal/examportal/exam-portal
```

## Step 2: Install Dependencies

Install all required npm packages:

```bash
npm install
```

This will install all dependencies listed in `package.json`.

## Step 3: Set Up MongoDB

### Option A: MongoDB Atlas (Cloud - Recommended for Development)

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Sign up for a free account
3. Create a new cluster (choose the free tier)
4. Create a database user:
   - Go to "Database Access"
   - Click "Add New Database User"
   - Choose "Password" authentication
   - Create username and password (save these!)
5. Whitelist your IP:
   - Go to "Network Access"
   - Click "Add IP Address"
   - Click "Allow Access from Anywhere" (for development) or add your IP
6. Get your connection string:
   - Go to "Clusters"
   - Click "Connect"
   - Choose "Connect your application"
   - Copy the connection string (looks like: `mongodb+srv://username:password@cluster.mongodb.net/`)
   - Replace `<password>` with your database user password
   - Add database name at the end: `mongodb+srv://username:password@cluster.mongodb.net/examportal`

### Option B: Local MongoDB

1. Install MongoDB locally ([Download](https://www.mongodb.com/try/download/community))
2. Start MongoDB service:
   ```bash
   # macOS (using Homebrew)
   brew services start mongodb-community
   
   # Linux
   sudo systemctl start mongod
   
   # Windows
   # MongoDB should start automatically as a service
   ```
3. Your connection string will be: `mongodb://localhost:27017/examportal`

## Step 4: Set Up Google OAuth (for Authentication)

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project (or select existing)
3. Enable Google+ API:
   - Go to "APIs & Services" > "Library"
   - Search for "Google+ API" and enable it
4. Create OAuth 2.0 credentials:
   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "OAuth client ID"
   - Choose "Web application"
   - Add authorized redirect URIs:
     - `http://localhost:3000/api/auth/callback/google` (for development)
     - `https://yourdomain.com/api/auth/callback/google` (for production)
   - Copy the **Client ID** and **Client Secret**

## Step 5: Create Environment Variables File

Create a `.env.local` file in the root directory:

```bash
touch .env.local
```

Open `.env.local` and add the following:

```env
# MongoDB Connection
MONGODB_URI=your_mongodb_connection_string_here

# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=generate_a_random_secret_here

# Google OAuth Credentials
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here

# Payment Gateway (Optional - for now)
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

### Generate NextAuth Secret

Generate a random secret for `NEXTAUTH_SECRET`:

```bash
# Using OpenSSL
openssl rand -base64 32

# Or using Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Copy the output and paste it as your `NEXTAUTH_SECRET`.

### Example `.env.local`:

```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/examportal
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=abc123xyz456random_secret_key_here
GOOGLE_CLIENT_ID=123456789-abcdefghijklmnop.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-abcdefghijklmnopqrstuvwxyz
```

## Step 6: Verify Database Connection

Test your database connection:

```bash
# The project has a test endpoint, but first start the dev server
npm run dev
```

Then visit: `http://localhost:3000/api/test-db`

You should see a success message if the connection works.

## Step 7: Run the Development Server

Start the Next.js development server:

```bash
npm run dev
```

You should see output like:

```
▲ Next.js 16.0.7
- Local:        http://localhost:3000
- Ready in 2.5s
```

## Step 8: Open the Application

Open your browser and navigate to:

```
http://localhost:3000
```

You should be redirected to the login page.

## Step 9: Test the Application

### Initial Setup (First Time)

1. **Login**: Click "Continue with Google" and sign in with your Google account
2. **Dashboard**: You should see the dashboard with "My Exams" (empty) and "Explore Exams"
3. **Create Sample Data** (see below)

### Create Sample Exam Data

The application needs exam data to function. You can create sample data using MongoDB or create a seed script. For now, you can manually add data:

1. Connect to your MongoDB database
2. Create an exam document:

```javascript
// In MongoDB shell or Compass
use examportal

db.exams.insertOne({
  examType: "JEE-MAIN",
  name: "Prepare for JEE Main",
  description: "Comprehensive JEE Main preparation with previous year papers and mock tests",
  price: 199,
  isActive: true,
  createdAt: new Date()
})
```

3. Create a paper document:

```javascript
db.papers.insertOne({
  examType: "JEE-MAIN",
  paperType: "mock",
  paperId: "JEE-MAIN-MOCK-1",
  title: "JEE Main Mock Test 1",
  mockNumber: 1,
  duration: 180,
  totalQuestions: 90,
  subjects: ["Physics", "Chemistry", "Maths"],
  markingScheme: {
    correct: 4,
    incorrect: -1,
    unanswered: 0
  },
  isFree: true,
  isActive: true,
  createdAt: new Date()
})
```

4. Create sample questions (at least a few to test):

```javascript
db.questions.insertMany([
  {
    text: "What is the value of 2 + 2?",
    options: [
      { id: "A", text: "3" },
      { id: "B", text: "4" },
      { id: "C", text: "5" },
      { id: "D", text: "6" }
    ],
    correctOption: "B",
    subject: "Maths",
    examId: "JEE-MAIN-MOCK-1",
    questionType: "MCQ",
    marks: 4
  }
  // Add more questions...
])
```

## Step 10: Build for Production (Optional)

When ready to deploy:

```bash
# Build the application
npm run build

# Start production server
npm start
```

## Troubleshooting

### Issue: "MongoDB connection failed"

**Solution:**
- Check your `MONGODB_URI` in `.env.local`
- Ensure MongoDB is running (if local)
- Verify network access (if using Atlas)
- Check username/password are correct

### Issue: "NextAuth error" or "OAuth error"

**Solution:**
- Verify `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are correct
- Check redirect URI matches in Google Cloud Console
- Ensure `NEXTAUTH_URL` matches your actual URL
- Verify `NEXTAUTH_SECRET` is set

### Issue: "Module not found" errors

**Solution:**
```bash
# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Issue: Port 3000 already in use

**Solution:**
```bash
# Use a different port
PORT=3001 npm run dev
```

Or kill the process using port 3000:
```bash
# macOS/Linux
lsof -ti:3000 | xargs kill

# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

## Next Steps

1. **Add More Content**: Create more exams, papers, and questions
2. **Configure Payment**: Set up Razorpay for real payments
3. **Customize**: Modify styling, add features
4. **Deploy**: Deploy to Vercel, Netlify, or your preferred platform

## Quick Reference Commands

```bash
# Development
npm run dev

# Build
npm run build

# Production
npm start

# Lint
npm run lint
```

## Need Help?

- Check the `README.md` for project overview
- Review `PLAN.md` for detailed feature documentation
- Check Next.js documentation: https://nextjs.org/docs
- Check MongoDB documentation: https://docs.mongodb.com/

---

**Happy Coding! 🚀**

