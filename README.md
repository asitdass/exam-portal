# Exam Portal

A comprehensive exam portal for competitive exam preparation (JEE Main, CAT, NEET, etc.) with free and paid enrollment options, real-time exam experience, detailed analytics, and leaderboards.

## Features

- ✅ User Authentication (Google OAuth via NextAuth)
- ✅ Dashboard with "My Exams" and "Explore Exams"
- ✅ Free Enrollment (1 previous year paper + 1 mock test)
- ✅ Full Access Enrollment (₹199 per exam type)
- ✅ Real-time Exam Interface with Timer
- ✅ Detailed Results & Analysis
- ✅ Solutions & Explanations
- ✅ Leaderboard System
- ✅ Payment Integration (Razorpay ready)

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Database**: MongoDB with Mongoose
- **Authentication**: NextAuth.js
- **Styling**: Tailwind CSS
- **Language**: TypeScript

## Quick Start

### Prerequisites
- Node.js 18+ and npm
- MongoDB (local or Atlas)
- Google OAuth credentials

### Quick Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   Create `.env.local` file (see [SETUP.md](./SETUP.md) for details)

3. **Run development server:**
   ```bash
   npm run dev
   ```

4. **Open browser:**
   Navigate to [http://localhost:3000](http://localhost:3000)

📖 **For detailed step-by-step instructions, see [SETUP.md](./SETUP.md)**

## Project Structure

```
app/
├── api/                    # API routes
│   ├── auth/              # Authentication
│   ├── enrollments/       # Enrollment management
│   ├── exams/             # Exam data
│   ├── papers/            # Paper data
│   ├── attempts/          # Exam attempts
│   ├── results/           # Results & analysis
│   ├── leaderboard/       # Leaderboard data
│   └── payments/         # Payment processing
├── dashboard/             # Dashboard pages
│   ├── exams/            # Exam pages
│   ├── results/          # Results pages
│   └── leaderboard/      # Leaderboard pages
└── login/                # Login page

components/
├── auth/                 # Authentication components
├── dashboard/            # Dashboard components
├── enrollment/           # Enrollment components
├── exam/                 # Exam interface components
├── papers/               # Paper components
├── results/              # Results components
└── leaderboard/          # Leaderboard components

lib/
├── models/               # Database models
├── utils/                # Utility functions
└── db.ts                 # Database connection
```

## Database Models

- **User**: User accounts with enrollment history
- **Exam**: Exam types (JEE Main, CAT, etc.)
- **Paper**: Individual papers (previous year or mock)
- **Question**: Questions with solutions
- **Attempt**: User exam attempts
- **Leaderboard**: Rankings per paper

## Key Features Implementation

### Enrollment System

- **Free Enrollment**: Grants access to 1 previous year paper + 1 mock test
- **Full Access**: ₹199 payment for all papers with up to 3 attempts per paper

### Exam Interface

- Real-time timer with warnings
- Question navigation with color coding
- Auto-save every 30 seconds
- Mark for review functionality
- Section-wise navigation

### Results & Analysis

- Score breakdown (total, subject-wise)
- Question-wise review
- Solutions and explanations
- Best score tracking
- Comparison with previous attempts

### Leaderboard

- Paper-wise rankings
- Best score tracking
- User position highlighting
- Top performers display

## Payment Integration

The payment system is set up for Razorpay integration. Currently, it uses a mock implementation. To enable real payments:

1. Sign up for Razorpay account
2. Get API keys
3. Update `lib/utils/payment.ts` with Razorpay SDK
4. Update payment verification logic

## Next Steps

1. Add sample exam data (papers, questions)
2. Configure payment gateway (Razorpay)
3. Add more exam types
4. Implement admin panel for content management
5. Add email notifications
6. Performance optimization
7. Testing & bug fixes

## License

MIT
