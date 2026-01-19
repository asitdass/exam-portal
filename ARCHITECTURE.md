# Exam Portal - Complete Architecture & Documentation

## 📚 Table of Contents
1. [Project Overview](#project-overview)
2. [Tech Stack](#tech-stack)
3. [Database Schema](#database-schema)
4. [Code Structure](#code-structure)
5. [Feature Implementation](#feature-implementation)
6. [API Routes](#api-routes)
7. [Component Architecture](#component-architecture)
8. [Authentication Flow](#authentication-flow)
9. [Key Algorithms](#key-algorithms)
10. [Development Roadmap](#development-roadmap)

---

## Project Overview

**Exam Portal (Prepify)** is a comprehensive online examination platform designed for competitive exam preparation (JEE Main, CAT, NEET, etc.). It provides users with:

- Free enrollment (limited papers)
- Paid enrollment (full access with ₹199/exam type)
- Real-time exam experience with NTA-style interface
- Detailed performance analytics
- Leaderboard system with ranking
- Payment integration (Razorpay ready)
- Solutions and explanations

### Key Metrics

- **Users**: Can enroll in multiple exam types
- **Papers**: Previous year papers + Mock tests per exam
- **Attempts**: Max 3 attempts per paper (full access only)
- **Pricing**: ₹199 per exam type for full access
- **Free Tier**: 1 previous year paper + 1 mock test

---

## Tech Stack

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| **Framework** | Next.js | 16.0.7 | Full-stack React framework with App Router |
| **Language** | TypeScript | 5.x | Type-safe development |
| **Database** | MongoDB | 7.0.0 | Document-based NoSQL database |
| **ORM** | Mongoose | 9.0.0 | MongoDB schema and validation |
| **Authentication** | NextAuth.js | 4.24.13 | OAuth 2.0 with Google provider |
| **Styling** | Tailwind CSS | 4 | Utility-first CSS framework |
| **Icons** | Lucide React | 0.555.0 | SVG icon library |
| **Math Rendering** | KaTeX | 0.16.25 | LaTeX math rendering |
| **Utilities** | clsx, tailwind-merge | Latest | Class name management |

---

## Database Schema

### 1. **User Collection**
Stores user account information and enrollment history.

```typescript
{
  _id: ObjectId,
  email: string (unique),           // "user@example.com"
  name: string,                      // "John Doe"
  image: string,                     // Google profile image URL
  enrollments: [
    {
      examType: string,              // "JEE-MAIN", "CAT", "NEET"
      enrollmentType: 'free' | 'full',
      enrolledAt: Date,
      paymentId?: string,            // Razorpay payment ID
      paymentAmount?: number,        // 199 (in INR)
      paymentDate?: Date
    }
  ],
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes**:
- `email` (unique)

**Usage**: Authentication, enrollment status, payment records

---

### 2. **Exam Collection**
Defines available exam types in the portal.

```typescript
{
  _id: ObjectId,
  examType: string (unique),         // "JEE-MAIN", "CAT", "NEET"
  name: string,                      // "Prepare for JEE Main"
  description: string,               // Detailed exam description
  price: number,                     // 199
  isActive: boolean,                 // true/false
  createdAt: Date
}
```

**Indexes**:
- `examType` (unique)

**Usage**: Listing exam types, pricing information

**Sample Data**:
```javascript
{
  examType: "JEE-MAIN",
  name: "Prepare for JEE Main",
  description: "Access to 15+ years of previous papers and 10 mock tests",
  price: 199,
  isActive: true
}
```

---

### 3. **Paper Collection**
Individual exam papers (previous year or mock tests).

```typescript
{
  _id: ObjectId,
  examType: string,                  // "JEE-MAIN"
  paperType: 'previous_year' | 'mock',
  paperId: string (unique),          // "JEE-MAIN-2024-JAN-27-S1" or "JEE-MAIN-MOCK-1"
  title: string,                     // "JEE Main Jan 27, 2024 Shift 1"
  year?: number,                     // 2024 (for previous year papers)
  shift?: string,                    // "S1", "S2"
  mockNumber?: number,               // 1 (for mock tests)
  duration: number,                  // 180 (minutes)
  totalQuestions: number,            // 90
  subjects: string[],                // ["Physics", "Chemistry", "Maths"]
  markingScheme: {
    correct: number,                 // 4 (marks for correct answer)
    incorrect: number,               // -1 (marks for wrong answer)
    unanswered: number               // 0 (marks for unanswered)
  },
  isFree: boolean,                   // true/false (available in free tier)
  isActive: boolean,                 // true/false
  createdAt: Date
}
```

**Indexes**:
- `examType`, `paperType` (combined)
- `paperId` (unique)

**Usage**: Paper listing, enrollment checks, access control

**Sample Data**:
```javascript
{
  examType: "JEE-MAIN",
  paperType: "previous_year",
  paperId: "JEE-MAIN-2024-JAN-27-S1",
  title: "JEE Main January 27, 2024 Shift 1",
  year: 2024,
  shift: "S1",
  duration: 180,
  totalQuestions: 90,
  subjects: ["Physics", "Chemistry", "Maths"],
  markingScheme: { correct: 4, incorrect: -1, unanswered: 0 },
  isFree: true,
  isActive: true
}
```

---

### 4. **Question Collection**
Individual questions with solutions and explanations.

```typescript
{
  _id: ObjectId,
  text: string,                      // Question text (can contain LaTeX)
  options: [
    {
      id: string,                    // "A", "B", "C", "D"
      text: string                   // Option text
    }
  ],
  correctOption: string (select:false), // "B" (hidden from frontend)
  subject: string,                   // "Physics", "Chemistry", "Maths"
  examId: string,                    // Paper.paperId
  questionType: 'MCQ' | 'NUMERICAL', // Type of question
  marks: number,                     // 4
  solution?: string,                 // Detailed solution text
  explanation?: string,              // Step-by-step explanation
  concepts?: string[]                // ["Optics", "Ray Optics"]
}
```

**Indexes**:
- `examId` (for fetching paper questions)

**Usage**: Displaying questions during exam, showing solutions after submission

**Security Note**: `correctOption` field has `select: false` to prevent exposing answers in API responses automatically.

**Sample Data**:
```javascript
{
  text: "A ray of light enters from a medium A into B at angle θ with the normal. What is the refracted angle?",
  options: [
    { id: "A", text: "θ" },
    { id: "B", text: "2θ" },
    { id: "C", text: "θ/2" },
    { id: "D", text: "90° - θ" }
  ],
  correctOption: "B",
  subject: "Physics",
  examId: "JEE-MAIN-2024-JAN-27-S1",
  questionType: "MCQ",
  marks: 4,
  concepts: ["Optics", "Refraction"]
}
```

---

### 5. **Attempt Collection**
Records of user exam attempts with answers and scores.

```typescript
{
  _id: ObjectId,
  studentId: string,                 // User._id
  paperId: string,                   // Paper.paperId
  paperType: string,                 // "previous_year" | "mock"
  attemptNumber: number,             // 1, 2, or 3
  startTime: Date,                   // When exam started
  endTime?: Date,                    // When exam ended
  submittedAt?: Date,                // When exam was submitted
  answers: [
    {
      questionId: ObjectId,          // Question._id
      selectedOption?: string,       // "B" (user's answer)
      status: string,                // NTA color code
      timeSpent: number              // Seconds
    }
  ],
  isSubmitted: boolean,              // true/false
  score: number,                     // Total score obtained
  totalMarks: number,                // Maximum possible score
  subjectWiseScore: {
    Physics?: number,
    Chemistry?: number,
    Maths?: number
  },
  timeTaken: number,                 // Total time taken in minutes
  createdAt: Date
}
```

**Indexes**:
- `studentId`, `paperId` (combined)
- `paperId`, `score` (for leaderboard)

**Status Values** (NTA Color Coding):
- `not_visited` - White/Gray
- `not_answered` - Red
- `answered` - Green
- `marked_for_review` - Yellow
- `answered_marked_for_review` - Blue

**Usage**: Storing exam attempts, calculating results, leaderboard

---

### 6. **Leaderboard Collection**
Rankings for each paper based on best scores.

```typescript
{
  _id: ObjectId,
  paperId: string,                   // Paper.paperId
  userId: string,                    // User._id
  bestScore: number,                 // Highest score for this paper
  bestAttemptId: ObjectId,           // Attempt._id of best score
  totalAttempts: number,             // Total attempts made
  rank?: number,                     // Position in leaderboard
  lastUpdated: Date
}
```

**Indexes**:
- `paperId`, `bestScore` (for ranking)
- `paperId`, `userId` (unique, prevents duplicates)

**Usage**: Displaying rankings, user position, top performers

**Sample Data**:
```javascript
{
  paperId: "JEE-MAIN-2024-JAN-27-S1",
  userId: ObjectId("..."),
  bestScore: 285,
  bestAttemptId: ObjectId("..."),
  totalAttempts: 2,
  rank: 15
}
```

---

## Code Structure

### Directory Organization

```
exam-portal/
├── app/                          # Next.js App Router
│   ├── api/                      # API Routes
│   │   ├── auth/
│   │   │   └── [...nextauth]/   # NextAuth configuration
│   │   ├── attempts/            # Exam attempt endpoints
│   │   ├── enrollments/         # User enrollment endpoints
│   │   ├── exams/               # Exam listing endpoints
│   │   ├── papers/              # Paper data endpoints
│   │   ├── results/             # Results & analysis endpoints
│   │   ├── leaderboard/         # Leaderboard endpoints
│   │   ├── payments/            # Payment processing endpoints
│   │   └── test-db/             # Database connection test
│   ├── dashboard/               # Dashboard pages
│   │   ├── layout.tsx           # Dashboard layout
│   │   ├── page.tsx             # Main dashboard
│   │   ├── exams/
│   │   │   └── [examType]/
│   │   │       ├── page.tsx           # Exam details
│   │   │       ├── papers/
│   │   │       │   └── [paperId]/
│   │   │       │       ├── page.tsx           # Paper selection
│   │   │       │       └── attempt/
│   │   │       │           └── [attemptId]/
│   │   │       │               └── page.tsx   # Active exam interface
│   │   │       └── payment/
│   │   │           └── page.tsx       # Payment page
│   │   ├── results/
│   │   │   └── [attemptId]/
│   │   │       └── page.tsx           # Results & analysis
│   │   └── leaderboard/
│   │       └── [paperId]/
│   │           └── page.tsx           # Paper leaderboard
│   ├── login/
│   │   └── page.tsx             # Login page
│   ├── layout.tsx               # Root layout
│   ├── page.tsx                 # Home (redirects)
│   └── globals.css              # Global styles
├── components/                   # React components
│   ├── auth/
│   │   └── SignOutButton.tsx    # Sign out button
│   ├── dashboard/
│   │   ├── ExamCard.tsx         # Exam card in explore section
│   │   ├── ExploreExams.tsx     # Browse exam types
│   │   └── MyExams.tsx          # Enrolled exams
│   ├── enrollment/
│   │   └── EnrollmentModal.tsx  # Free/Paid enrollment modal
│   ├── exam/
│   │   ├── ExamInterface.tsx    # Main exam UI
│   │   ├── QuestionPanel.tsx    # Question display
│   │   ├── QuestionPalette.tsx  # Question navigation
│   │   ├── SubmitModal.tsx      # Submission confirmation
│   │   └── Timer.tsx            # Countdown timer
│   ├── exams/
│   │   └── ExamDetailsClient.tsx # Exam details display
│   ├── papers/
│   │   └── PaperDetailsClient.tsx # Paper details display
│   ├── providers/
│   │   └── SessionProvider.tsx  # NextAuth session provider
│   ├── results/
│   │   └── ResultsClient.tsx    # Results display & analysis
│   ├── MathText.tsx             # LaTeX math rendering
│   └── leaderboard/             # Leaderboard components (TBD)
├── lib/                          # Utility functions
│   ├── auth.ts                  # Auth helpers
│   ├── db.ts                    # MongoDB connection
│   ├── models/                  # Mongoose schemas
│   │   ├── Attempt.ts
│   │   ├── Exam.ts
│   │   ├── Leaderboard.ts
│   │   ├── Paper.ts
│   │   ├── Question.ts
│   │   └── User.ts
│   └── utils/
│       ├── enrollment.ts        # Enrollment logic
│       ├── leaderboard.ts       # Leaderboard calculations
│       ├── payment.ts           # Payment utilities
│       └── scoring.ts           # Score calculation
├── public/                       # Static assets
├── types/
│   └── next-auth.d.ts           # NextAuth type definitions
├── tsconfig.json                # TypeScript config
├── next.config.ts               # Next.js config
├── package.json                 # Dependencies
├── README.md                    # Project overview
├── SETUP.md                     # Setup instructions
├── PLAN.md                      # Implementation plan
└── ARCHITECTURE.md              # This file
```

---

## Feature Implementation

### 1. Authentication System

**Status**: ✅ Implemented

**Flow**:
1. User visits `/login`
2. Clicks "Continue with Google"
3. Redirected to Google OAuth consent screen
4. Google redirects to `/api/auth/callback/google`
5. NextAuth creates JWT session
6. User created/updated in MongoDB
7. Redirected to `/dashboard`

**Key Files**:
- `app/api/auth/[...nextauth]/route.ts` - OAuth configuration
- `lib/auth.ts` - Auth helpers
- `app/login/page.tsx` - Login UI

**Implementation Details**:
```typescript
// Callbacks in NextAuth
1. signIn: Create/update user in DB on first login
2. session: Add user ID to session
3. JWT: Store user info in token
```

---

### 2. Dashboard

**Status**: ✅ Implemented

**Features**:
- Welcome message with user name
- "My Exams" section (enrolled exams)
- "Explore Exams" section (browse exam types)

**Components**:
- `MyExams.tsx` - Displays enrolled exams
- `ExploreExams.tsx` - Lists available exam types
- `ExamCard.tsx` - Individual exam card

**Data Flow**:
```
Dashboard → fetch /api/exams
         → fetch /api/enrollments
         → Display cards with enrollment status
```

---

### 3. Enrollment System

**Status**: ✅ Implemented

**Types**:
1. **Free Enrollment**
   - Grants access to 1 previous year paper
   - Access to 1 mock test
   - Single attempt per paper
   - Instant activation

2. **Full Access Enrollment**
   - All previous year papers (15+ years)
   - All mock tests (10+ mocks)
   - 3 attempts per paper
   - Payment required (₹199)

**API Endpoint**: `POST /api/enrollments`

**Request Body**:
```json
{
  "examType": "JEE-MAIN",
  "enrollmentType": "free",
  "paymentId": "optional_payment_id",
  "paymentAmount": "199"
}
```

**Access Control Logic** (`lib/utils/enrollment.ts`):
```typescript
1. checkEnrollment(userId, examType)
   → Returns: 'free' | 'full' | null

2. getAvailablePapers(userId, examType)
   → If free: return papers where isFree=true (max 2)
   → If full: return all papers

3. canAccessPaper(userId, paperId)
   → Check enrollment status
   → Check if paper matches tier
```

---

### 4. Exam Interface

**Status**: ✅ Implemented

**Components**:
- `ExamInterface.tsx` - Main exam UI
- `QuestionPanel.tsx` - Current question display
- `QuestionPalette.tsx` - Question navigation grid
- `Timer.tsx` - Countdown timer
- `SubmitModal.tsx` - Submission confirmation

**Features**:
- ✅ Real-time timer with warnings
- ✅ Question navigation with color coding
- ✅ Auto-save every 30 seconds
- ✅ Mark for review
- ✅ Auto-submit on time expiry

**Color Coding System** (NTA Style):
- ⚪ Not Visited - Gray
- 🔴 Not Answered - Red
- 🟢 Answered - Green
- 🟡 Marked for Review - Yellow
- 🔵 Answered & Marked - Blue

**Data Flow**:
```
1. User starts attempt
   → POST /api/attempts (create attempt record)
   → GET /api/papers/{paperId}/questions

2. User answers/marks
   → State update (React)
   → Auto-save to DB every 30s

3. User submits
   → PUT /api/attempts/{attemptId}/submit
   → Calculate score
   → Update leaderboard
   → Redirect to results
```

---

### 5. Scoring System

**Status**: ✅ Implemented

**File**: `lib/utils/scoring.ts`

**Process**:
1. Get all questions for the paper
2. Compare user answers with correct answers
3. Apply marking scheme:
   - Correct answer: +4
   - Wrong answer: -1
   - Unanswered: 0
4. Calculate subject-wise scores
5. Return detailed score breakdown

**Score Calculation**:
```typescript
score = 0
for each answer:
  if answer == correctAnswer:
    score += 4
  else if answer == null:
    score += 0
  else:
    score += -1

totalMarks = totalQuestions * 4
```

---

### 6. Results & Analysis

**Status**: ✅ Implemented

**Features**:
- Score card (total, percentage, subject-wise)
- Question-wise review (correct/incorrect/unanswered)
- Solutions and explanations
- Best score tracking
- Comparison with previous attempts

**API Endpoint**: `GET /api/results/{attemptId}`

**Response Structure**:
```json
{
  "attempt": { /* attempt data */ },
  "paper": { /* paper data */ },
  "questions": [
    {
      "questionId": "...",
      "question": "Question text",
      "options": [...],
      "correctOption": "B",
      "selectedOption": "A",
      "isCorrect": false,
      "marksObtained": -1,
      "solution": "Detailed solution",
      "explanation": "Step-by-step explanation",
      "concepts": ["Physics", "Optics"],
      "subject": "Physics"
    }
  ],
  "bestScore": 285,
  "totalAttempts": 2
}
```

---

### 7. Leaderboard System

**Status**: ✅ Implemented

**File**: `lib/utils/leaderboard.ts`

**Features**:
- Paper-wise rankings
- Based on best score
- Auto-updated after each submission
- User position highlighting
- Rank calculation

**Update Process**:
```typescript
1. After exam submission:
   → Calculate score
   → Check if best score for user on this paper
   → Update/create leaderboard entry
   → Recalculate all ranks for paper
```

**Leaderboard Entry**:
```json
{
  "paperId": "JEE-MAIN-2024-JAN-27-S1",
  "userId": "user123",
  "bestScore": 285,
  "totalAttempts": 2,
  "rank": 15
}
```

---

### 8. Payment Integration

**Status**: 🚧 Partially Implemented (Mock Only)

**File**: `lib/utils/payment.ts`

**Current State**:
- Mock payment order creation
- Mock payment verification
- Structure ready for Razorpay integration

**Next Steps to Enable Real Payments**:
1. Sign up for Razorpay account
2. Get API key and secret
3. Update payment endpoints:
   - `POST /api/payments/create-order`
   - `POST /api/payments/verify`
4. Implement Razorpay SDK integration
5. Update order verification logic

**Payment Flow** (To Be Implemented):
```
1. User clicks "Enroll for Full Access"
2. → Redirect to /dashboard/exams/[examType]/payment
3. → Create order via /api/payments/create-order
4. → Open Razorpay payment modal
5. → Payment success/failure callback
6. → Verify payment via /api/payments/verify
7. → Update user enrollment if verified
8. → Show success message
```

---

## API Routes

### Authentication
- `POST /api/auth/[...nextauth]` - NextAuth handlers

### Exams
- `GET /api/exams` - List all exam types

### Papers
- `GET /api/papers?examType=...` - List papers by exam type
- `GET /api/papers/{paperId}` - Get paper details
- `GET /api/papers/{paperId}/questions` - Get questions (without answers)

### Enrollments
- `GET /api/enrollments` - Get user enrollments
- `POST /api/enrollments` - Create/upgrade enrollment
- `GET /api/enrollments/{examType}` - Check enrollment status

### Attempts
- `GET /api/attempts?paperId=...` - Get user attempts
- `POST /api/attempts` - Start new attempt
- `GET /api/attempts/{attemptId}` - Get attempt details
- `PUT /api/attempts/{attemptId}` - Save answers
- `POST /api/attempts/{attemptId}/submit` - Submit exam

### Results
- `GET /api/results/{attemptId}` - Get detailed results

### Leaderboard
- `GET /api/leaderboard/{paperId}` - Get paper leaderboard

### Payments
- `POST /api/payments/create-order` - Create payment order
- `POST /api/payments/verify` - Verify payment

### Utilities
- `GET /api/test-db` - Test database connection

---

## Component Architecture

### Page Structure

```
Home (/)
├── Redirect based on session
├── If authenticated → /dashboard
└── If not → /login

Login (/login)
├── Google OAuth button
└── Redirect to /dashboard on success

Dashboard (/dashboard)
├── MyExams
│   └── List of enrolled exam types
├── ExploreExams
│   ├── ExamCard (for each exam type)
│   └── EnrollmentModal on click
└── ExamDetailsClient

Exam Details (/dashboard/exams/[examType])
├── Exam description
├── Papers list
└── Paper type filter (previous year / mock)

Papers List (/dashboard/exams/[examType]/papers)
├── Available papers based on enrollment
├── Attempt counter per paper
└── Paper card (clickable)

Active Exam (/dashboard/exams/[examType]/papers/[paperId]/attempt/[attemptId])
├── ExamInterface (full screen)
├── ├── Timer (top right)
├── ├── QuestionPanel (left)
├── ├── QuestionPalette (right/bottom)
├── └── SubmitModal
└── Auto-save indicator

Results (/dashboard/results/[attemptId])
├── Score card
├── Subject-wise breakdown
├── Question-wise review
├── Solutions
└── Best attempt indicator

Leaderboard (/dashboard/leaderboard/[paperId])
├── Paper name
├── Top 100 ranks
├── User's rank (highlighted)
└── Refresh button
```

---

## Authentication Flow

### NextAuth.js Integration

**Providers**: Google OAuth

**Session Strategy**: JWT

**Callbacks**:

1. **signIn Callback**
   - Triggers when user signs in via Google
   - Creates new User document if doesn't exist
   - Updates user info (name, image)
   - Returns true/false for success/failure

2. **session Callback**
   - Adds user ID to session
   - Called on every request
   - Stores user reference in JWT

3. **jwt Callback** (implicit)
   - Encodes user info in JWT
   - Sent as cookie to frontend

**Session Object**:
```typescript
{
  user: {
    email: string,
    name: string,
    image: string,
    id: string        // Added by session callback
  },
  expires: string     // ISO date
}
```

---

## Key Algorithms

### 1. Score Calculation Algorithm

```typescript
function calculateScore(attempt, paper, questions):
  score = 0
  correctCount = 0
  incorrectCount = 0
  unansweredCount = 0
  subjectScores = {}

  for each answer in attempt.answers:
    question = find question with this ID
    subject = question.subject

    if answer.selectedOption == null:
      score += paper.markingScheme.unanswered  // 0
      unansweredCount++
    else if answer.selectedOption == question.correctOption:
      score += paper.markingScheme.correct      // 4
      correctCount++
    else:
      score += paper.markingScheme.incorrect    // -1
      incorrectCount++

    subjectScores[subject] += markObtained

  return {
    score: score,
    totalMarks: questions.length * paper.markingScheme.correct,
    correctCount,
    incorrectCount,
    unansweredCount,
    subjectWiseScore
  }
```

### 2. Leaderboard Ranking Algorithm

```typescript
function recalculateRanks(paperId):
  entries = query Leaderboard
           .find({paperId})
           .sort({bestScore: -1, lastUpdated: 1})

  for i = 0 to entries.length:
    entries[i].rank = i + 1
    save(entries[i])
```

### 3. Paper Access Algorithm

```typescript
function canAccessPaper(userId, paperId):
  paper = Paper.findById(paperId)
  if !paper:
    return false

  enrollment = User.findById(userId)
              .enrollments
              .find(e => e.examType == paper.examType)

  if !enrollment:
    return false

  if enrollment.type == 'full':
    return true

  if enrollment.type == 'free':
    return paper.isFree == true

  return false
```

---

## Development Roadmap

### Completed Features ✅

1. **Authentication**
   - Google OAuth integration
   - User session management
   - Auto-create/update users

2. **Dashboard**
   - My exams display
   - Explore exams
   - Exam cards with icons

3. **Enrollment**
   - Free enrollment (instant)
   - Full access enrollment (payment-ready)
   - Enrollment status checking

4. **Exam Interface**
   - Real exam experience
   - NTA-style color coding
   - Auto-save every 30s
   - Timer with warnings
   - Question navigation

5. **Scoring**
   - Auto-calculation on submission
   - Subject-wise breakdown
   - Attempt tracking

6. **Results**
   - Detailed analysis
   - Question-wise review
   - Solutions display
   - Best attempt tracking

7. **Leaderboard**
   - Paper-wise rankings
   - Auto-update on new attempts
   - Rank calculation

8. **Database**
   - All schemas defined
   - Proper indexing
   - Relationships established

### In-Progress Features 🚧

1. **Payment Integration**
   - Razorpay integration (structure ready)
   - Order creation
   - Payment verification
   - Webhook handling

### To-Be-Implemented Features 📋

1. **Admin Panel**
   - Add/edit exams
   - Upload questions
   - Manage papers
   - Analytics dashboard

2. **Advanced Features**
   - Email notifications (enrollment, results)
   - Performance trends/graphs
   - Weekly/monthly leaderboards
   - Student comparisons
   - Discussion forum

3. **Mobile Optimization**
   - Responsive exam interface
   - Mobile exam experience
   - Touch-friendly navigation

4. **Performance**
   - Question image hosting
   - Solution image optimization
   - Database query optimization
   - Caching strategies

5. **Analytics**
   - Student performance tracking
   - Weak areas identification
   - Concept-wise analysis
   - Time management insights

6. **Features Enhancements**
   - Numerical answer input
   - Custom shortcuts
   - Offline exam capability
   - Exam schedules/practice mode

---

## Environment Variables Required

```env
# MongoDB
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/examportal

# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=generated_random_secret

# Google OAuth
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret

# Razorpay (for payments)
RAZORPAY_KEY_ID=your_key_id
RAZORPAY_KEY_SECRET=your_key_secret
```

---

## Database Connection Flow

```
Next.js Server
    ↓
dbConnect() (lib/db.ts)
    ↓
Mongoose.connect(MONGODB_URI)
    ↓
Connection caching (global.mongoose)
    ↓
MongoDB (Atlas or Local)
```

**Connection Strategy**: 
- Single connection per process
- Cached globally to prevent multiple connections
- Auto-reconnect on failure

---

## Security Considerations

1. **Correct Answers**
   - Hidden via Mongoose `select: false`
   - Only fetched on server when needed
   - Never sent to frontend before submission

2. **Session Management**
   - JWT-based sessions
   - Secure cookies (httpOnly)
   - NextAuth validation on every request

3. **Access Control**
   - Enrollment verification on every API call
   - User ID verification for results/attempts
   - Paper access validation

4. **API Authentication**
   - All protected endpoints check session
   - User isolation (can't access others' data)
   - Rate limiting not yet implemented (TODO)

---

## Performance Optimization Opportunities

1. **Database**
   - Add caching for frequently accessed papers
   - Batch inserts for multiple questions
   - Connection pooling optimization

2. **Frontend**
   - Lazy load question images
   - Code splitting for exam interface
   - Memoization for leaderboard

3. **API**
   - Pagination for leaderboard
   - Limit fields in responses
   - Compress large responses

4. **Timer**
   - Client-side calculation (don't rely on server)
   - Synchronization on window focus

---

## Common Development Tasks

### Adding a New Exam Type

1. Create exam in MongoDB:
   ```javascript
   db.exams.insertOne({
     examType: "CAT",
     name: "Prepare for CAT",
     description: "...",
     price: 199,
     isActive: true
   })
   ```

2. Papers will be added separately per exam type

### Adding Questions for a Paper

1. Create Paper document first (if not exists)
2. Insert Question documents with `examId: "PAPER-ID"`
3. Ensure subject names match marking scheme

### Testing Enrollment

1. Login with test user
2. Check enrollments via `GET /api/enrollments`
3. Try accessing paper via `GET /api/papers/{paperId}`

### Debugging Score Calculation

1. Check Attempt document: `answers` array
2. Verify Question documents: `correctOption` field
3. Check Paper `markingScheme`
4. Run score calculation manually

---

## File Size Reference

| File Type | Typical Size | Note |
|-----------|--------------|------|
| Page/Component | 100-300 lines | Medium files |
| API Route | 50-100 lines | Focused endpoints |
| Model | 30-80 lines | Schema definitions |
| Util Function | 20-50 lines | Helper functions |

---

## Git Workflow

```
main (production)
  ↑
development (staging)
  ↑
feature/[feature-name] (development)
```

Commit messages:
- `feat: add feature name`
- `fix: fix issue description`
- `docs: update documentation`
- `refactor: refactor code section`

---

This documentation should give you a complete understanding of the exam portal architecture, implemented features, database structure, and development roadmap. Use this as your reference while developing new features!
