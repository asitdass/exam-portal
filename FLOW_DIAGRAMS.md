# Exam Portal - Flow Diagrams & Visual Guides

## 1. User Journey Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                     FIRST TIME USER                             │
└─────────────────────────────────────────────────────────────────┘
         │
         ├─→ Visit http://localhost:3000
         │   └─→ Redirected to /login
         │
         ├─→ Click "Continue with Google"
         │   └─→ Google OAuth Consent Screen
         │
         ├─→ Authenticate with Google
         │   └─→ User created in MongoDB
         │
         ├─→ Redirected to /dashboard
         │   ├─→ "My Exams" Section (empty)
         │   └─→ "Explore Exams" Section
         │
         ├─→ Browse Available Exam Types
         │   └─→ See "JEE Main", "CAT", "NEET", etc.
         │
         ├─→ Click on "JEE Main" Card
         │   └─→ Shows enrollment options modal
         │       ├─→ Free: 1 paper + 1 mock
         │       └─→ Full Access (₹199): All papers
         │
         ├─→ Choose "Free Enrollment"
         │   └─→ Instant enrollment granted
         │
         ├─→ View My Exams (now shows JEE Main)
         │   └─→ Click to expand and see papers
         │
         ├─→ Select a Paper
         │   └─→ See instructions and details
         │
         ├─→ Click "Start Exam"
         │   ├─→ Create attempt record
         │   ├─→ Fetch questions
         │   ├─→ Show exam interface
         │   │
         │   ├─→ EXAM EXPERIENCE (Real-time)
         │   │   ├─→ Answer questions
         │   │   ├─→ Timer counts down
         │   │   ├─→ Auto-save every 30s
         │   │   ├─→ Mark for review
         │   │   └─→ Navigate with question palette
         │   │
         │   ├─→ Click "Submit Exam" (or time expires)
         │   │   ├─→ Confirmation modal
         │   │   ├─→ Calculate score
         │   │   ├─→ Save attempt
         │   │   └─→ Update leaderboard
         │   │
         │   └─→ Redirected to Results Page
         │       ├─→ Score card
         │       ├─→ Subject-wise breakdown
         │       ├─→ Question-wise review
         │       ├─→ Solutions & explanations
         │       ├─→ Best score across attempts
         │       └─→ Option to attempt again
         │
         ├─→ View Leaderboard
         │   ├─→ See top 100 on this paper
         │   ├─→ Highlight own rank
         │   └─→ Compare with others
         │
         └─→ Repeat: Choose different paper / exam type


┌─────────────────────────────────────────────────────────────────┐
│                   RETURNING USER (Free Tier)                    │
└─────────────────────────────────────────────────────────────────┘
         │
         ├─→ Login with Google (instant)
         │
         ├─→ Dashboard shows "My Exams"
         │   └─→ JEE Main (already enrolled)
         │
         ├─→ Attempt 1: Take first paper
         │   └─→ Submit and view results
         │
         ├─→ Attempt 2: Take second paper
         │   └─→ Submit and view results
         │
         └─→ Try to start 3rd paper
            └─→ Error: Only 2 free papers (1 PY + 1 Mock)


┌─────────────────────────────────────────────────────────────────┐
│              UPGRADING TO FULL ACCESS (₹199)                    │
└─────────────────────────────────────────────────────────────────┘
         │
         ├─→ Click "Upgrade to Full Access"
         │   └─→ Redirected to payment page
         │
         ├─→ See enrollment details
         │   ├─→ Exam: JEE Main
         │   ├─→ Price: ₹199
         │   ├─→ What's included: All papers, 3 attempts each
         │   └─→ Payment button
         │
         ├─→ Click "Pay Now"
         │   └─→ Razorpay payment gateway opens
         │
         ├─→ Complete payment
         │   ├─→ Payment verified
         │   ├─→ Enrollment upgraded to "full"
         │   ├─→ Payment ID stored
         │   └─→ Redirect to dashboard
         │
         ├─→ Now can access ALL papers
         │   └─→ 15+ previous year papers
         │   └─→ 10+ mock tests
         │
         └─→ Can attempt each paper 3 times
```

---

## 2. Authentication Flow (OAuth 2.0)

```
┌──────────────┐                                    ┌─────────────────┐
│              │                                    │                 │
│   Browser    │                                    │  Google OAuth   │
│   (Client)   │                                    │   Provider      │
│              │                                    │                 │
└──────────────┘                                    └─────────────────┘
      │                                                    │
      │  1. Click "Continue with Google"                 │
      │───────────────────────────────────────────────────▶
      │                                                    │
      │  2. User logs in with Google account              │
      │◀──────────────────────────────────────────────────│
      │                                                    │
      │  3. Consent screen approval                       │
      │───────────────────────────────────────────────────▶
      │                                                    │
      │  4. Redirect with authorization code             │
      │◀──────────────────────────────────────────────────│
      │                                                    │
      │                                        ┌──────────────────┐
      │                                        │                  │
      │                                        │  Next.js Server  │
      │                                        │   /api/auth/     │
      │                                        │                  │
      │                                        └──────────────────┘
      │                                                │
      │  5. Send auth code to server                  │
      │───────────────────────────────────────────────▶
      │                                                │
      │                                   6. Exchange code for token
      │                                        (With server secrets)
      │                                                │
      │                                   7. Get user info from Google
      │                                                │
      │                                   8. Check if user exists
      │                                        in MongoDB
      │                                                │
      │                                   9. Create/Update user
      │                                                │
      │  10. Return JWT in secure cookie              │
      │◀───────────────────────────────────────────────
      │                                                │
      │  11. Redirect to /dashboard                    │
      │───────────────────────────────────────────────▶
      │                                                │
      │  12. Session restored from cookie              │
      │                                                │
      └────────────────────────────────────────────────

Flow Callbacks:
├─ signIn() → Create/update user in DB
├─ session() → Add user ID to session
└─ jwt() → Encode user info in token
```

---

## 3. Exam Submission & Scoring Flow

```
START EXAM
    │
    ├─→ POST /api/attempts (Create)
    │   ├─→ Verify enrollment (canAccessPaper)
    │   ├─→ Check max attempts (max 3)
    │   ├─→ Create Attempt document
    │   │   ├─ studentId = User._id
    │   │   ├─ paperId = Paper ID
    │   │   ├─ startTime = Now
    │   │   ├─ answers = [] (for each question)
    │   │   └─ isSubmitted = false
    │   └─→ Return attemptId
    │
    ├─→ GET /api/papers/{paperId}/questions
    │   ├─→ Fetch Paper
    │   ├─→ Fetch all Questions (without answers!)
    │   └─→ Return to exam interface
    │
    ├─→ USER SOLVES QUESTIONS (Local State)
    │   ├─→ Select option for question
    │   ├─→ Mark for review (optional)
    │   ├─→ Navigate between questions
    │   └─→ Status changes: not_visited → answered/marked
    │
    ├─→ AUTO-SAVE (Every 30 seconds)
    │   └─→ PUT /api/attempts/{attemptId}
    │       └─→ Save current answers array
    │
    ├─→ TIMER COUNTDOWN
    │   ├─→ 10 min remaining → Warning
    │   ├─→ 5 min remaining → Warning
    │   ├─→ 1 min remaining → Warning
    │   └─→ Time expired → Auto-submit
    │
    ├─→ USER SUBMITS EXAM
    │   │
    │   └─→ POST /api/attempts/{attemptId}/submit
    │       │
    │       ├─ Step 1: Mark as submitted
    │       │  └─ isSubmitted = true
    │       │  └─ submittedAt = Now
    │       │
    │       ├─ Step 2: Fetch all Questions (WITH answers)
    │       │  └─ Get correctOption for each
    │       │
    │       ├─ Step 3: Calculate Score
    │       │  ├─ For each answer:
    │       │  │  ├─ If answer == null → score += 0
    │       │  │  ├─ If answer == correct → score += 4
    │       │  │  └─ If answer != correct → score += -1
    │       │  ├─ Sum subject-wise scores
    │       │  ├─ Calculate total marks (questions × 4)
    │       │  └─ Count correct/incorrect/unanswered
    │       │
    │       ├─ Step 4: Save Score to Attempt
    │       │  ├─ score = calculated score
    │       │  ├─ totalMarks = max possible
    │       │  ├─ subjectWiseScore = breakdown
    │       │  └─ timeTaken = end - start
    │       │
    │       ├─ Step 5: Update Leaderboard
    │       │  ├─ Find or create leaderboard entry
    │       │  ├─ If score > bestScore:
    │       │  │  ├─ bestScore = score
    │       │  │  └─ bestAttemptId = this attempt
    │       │  ├─ Increment totalAttempts
    │       │  └─ Recalculate ranks (sort all by score)
    │       │
    │       └─ Step 6: Return result
    │           └─ Redirect to results page
    │
    └─→ VIEW RESULTS
        │
        └─→ GET /api/results/{attemptId}
            ├─→ Fetch Attempt with all answers
            ├─→ Fetch Paper for marking scheme
            ├─→ Fetch Questions with solutions
            ├─→ Fetch all user's attempts (for best score)
            │
            ├─→ Build detailed results
            │   ├─ Score card (total, percentage)
            │   ├─ Subject breakdown
            │   ├─ Question-wise review
            │   │  ├─ Your answer vs Correct answer
            │   │  ├─ Marks obtained per question
            │   │  ├─ Time spent
            │   │  ├─ Status (correct/incorrect/unanswered)
            │   │  ├─ Solution
            │   │  ├─ Explanation
            │   │  └─ Related concepts
            │   ├─ Best attempt indicator
            │   └─ Total attempts count
            │
            └─→ Display to user
                ├─ Share results option
                ├─ View solutions
                ├─ Attempt again button
                └─ View leaderboard
```

---

## 4. Enrollment & Access Control Flow

```
USER ENROLLMENT REQUEST
    │
    ├─→ Clicks "Enroll" button on exam card
    │
    ├─→ Check enrollment status
    │   │
    │   └─ GET /api/enrollments/{examType}
    │      ├─ If already enrolled:
    │      │  └─ Show "Already Enrolled" button
    │      └─ If not enrolled:
    │         ├─ Show Free option
    │         └─ Show Full Access option
    │
    ├─→ USER SELECTS FREE ENROLLMENT
    │   │
    │   ├─→ POST /api/enrollments
    │   │   ├─ enrollmentType = "free"
    │   │   ├─ Create enrollment entry
    │   │   └─ User.enrollments.push(newEnrollment)
    │   │
    │   └─→ Instant grant access
    │       └─ User can now see 2 papers (1 PY + 1 Mock)
    │
    ├─→ USER SELECTS FULL ACCESS (₹199)
    │   │
    │   ├─→ Redirect to payment page
    │   │   └─ Show exam details + price
    │   │
    │   ├─→ Click "Pay Now"
    │   │   └─ POST /api/payments/create-order
    │   │      ├─ Create payment order in Razorpay
    │   │      ├─ Generate order ID
    │   │      └─ Return to client
    │   │
    │   ├─→ Razorpay payment modal opens
    │   │   ├─ User enters payment details
    │   │   └─ Razorpay processes payment
    │   │
    │   ├─→ Payment success callback
    │   │   │
    │   │   ├─→ POST /api/payments/verify
    │   │   │   ├─ Verify payment signature
    │   │   │   ├─ Check with Razorpay
    │   │   │   └─ Return success/failure
    │   │   │
    │   │   ├─→ If verified:
    │   │   │   └─ POST /api/enrollments
    │   │   │      ├─ enrollmentType = "full"
    │   │   │      ├─ paymentId = Razorpay ID
    │   │   │      ├─ paymentAmount = 199
    │   │   │      └─ User gets full access
    │   │   │
    │   │   └─→ If failed:
    │   │       └─ Show error and retry
    │   │
    │   └─→ Redirect to dashboard
    │       └─ User can now see all papers
    │
    └─→ ACCESS CONTROL ON EVERY API CALL

ACCESSING PAPERS (per request):

    POST /api/attempts (to start exam)
        │
        ├─→ canAccessPaper(userId, paperId)
        │   │
        │   ├─ Step 1: Fetch paper
        │   │  └─ If paper doesn't exist → return false
        │   │
        │   ├─ Step 2: Check enrollment
        │   │  └─ checkEnrollment(userId, paper.examType)
        │   │
        │   ├─ Step 3: Match enrollment with paper
        │   │  ├─ If no enrollment → return false
        │   │  ├─ If free enrollment:
        │   │  │  └─ Check if paper.isFree == true → return true/false
        │   │  └─ If full enrollment → return true
        │   │
        │   └─→ Return access decision
        │
        └─→ If access denied → HTTP 403 Forbidden
            If access granted → Create attempt + proceed


PAPER AVAILABILITY LOGIC:

    Free Enrollment User
    ├─ Can see: Papers where isFree = true
    ├─ Count: Max 2 papers (1 previous year + 1 mock)
    ├─ Attempts: 1 per paper (single attempt)
    └─ Access checked: Via canAccessPaper()

    Full Access User
    ├─ Can see: All papers for that exam
    ├─ Count: Unlimited (15+ years + 10+ mocks)
    ├─ Attempts: 3 per paper
    └─ Access checked: Via canAccessPaper()
```

---

## 5. Leaderboard Update Flow

```
EXAM SUBMITTED
    │
    ├─→ Score calculated
    │   └─ score = 285
    │
    ├─→ UPDATE LEADERBOARD
    │   │
    │   └─→ updateLeaderboard(paperId, userId, attemptId, score)
    │       │
    │       ├─ Step 1: Check existing entry
    │       │  └─ leaderboard = findOne({paperId, userId})
    │       │
    │       ├─ Step 2: Compare with best score
    │       │  ├─ If score > leaderboard.bestScore:
    │       │  │  ├─ Update bestScore
    │       │  │  ├─ Update bestAttemptId
    │       │  │  └─ Increment totalAttempts
    │       │  └─ Else:
    │       │     └─ Just increment totalAttempts
    │       │
    │       ├─ Step 3: Recalculate all ranks
    │       │  │
    │       │  └─→ recalculateRanks(paperId)
    │       │      ├─ Fetch all leaderboard entries
    │       │      ├─ Sort by:
    │       │      │  1. bestScore DESC (higher score first)
    │       │      │  2. lastUpdated ASC (older updates first)
    │       │      └─ Assign rank 1, 2, 3, ...
    │       │
    │       └─ Step 4: Save updates
    │           └─ DB updated with new ranks
    │
    └─→ Leaderboard NOW REFLECTS CHANGES
        └─ User can view their new rank

VIEWING LEADERBOARD:

    GET /api/leaderboard/{paperId}
        │
        ├─→ Fetch all leaderboard entries
        │   └─ WHERE paperId = given paper
        │
        ├─→ Sort by bestScore DESC
        │
        ├─→ Limit to top 100
        │
        ├─→ Populate user details
        │   └─ name, email, image from User collection
        │
        └─→ Return with ranks and positions
            └─ User sees their rank highlighted

EXAMPLE LEADERBOARD:
    Rank │ Name         │ Best Score │ Attempts │ Status
    ─────┼──────────────┼────────────┼──────────┼────────
     1   │ Arjun Kumar  │    312     │    2     │ 🏆
     2   │ Priya Singh  │    298     │    1     │
     3   │ Rahul Patel  │    285     │    2     │ ← You
     ...
```

---

## 6. Component Interaction Diagram

```
App Router
│
├─ /login
│  └─ LoginPage
│     └─ SignInButton → NextAuth → Google OAuth
│
├─ /dashboard
│  └─ DashboardPage
│     ├─ MyExams
│     │  └─ Enrolled exam cards
│     │     └─ EnrollmentModal (click → upgrade)
│     │
│     └─ ExploreExams
│        └─ ExamCard (for each exam type)
│           └─ EnrollmentModal
│              ├─ Free option → POST /api/enrollments
│              └─ Full option → Redirect to payment
│
├─ /dashboard/exams/[examType]
│  └─ ExamDetailsClient
│     └─ Shows papers list
│        └─ Paper cards with attempt counters
│
├─ /dashboard/exams/[examType]/papers/[paperId]
│  └─ PaperDetailsClient
│     ├─ Paper instructions
│     └─ Start Exam button
│        └─ POST /api/attempts
│           └─ Create attempt record
│
├─ /dashboard/exams/[examType]/papers/[paperId]/attempt/[attemptId]
│  └─ ExamInterface
│     ├─ Timer component
│     │  └─ Countdown timer with warnings
│     ├─ QuestionPanel
│     │  ├─ Question text (with LaTeX)
│     │  ├─ Option selector
│     │  ├─ Mark for review button
│     │  └─ Previous/Next buttons
│     └─ QuestionPalette
│        ├─ Grid of all questions
│        ├─ Color coding (NTA style)
│        └─ Click to jump to question
│
├─ /dashboard/results/[attemptId]
│  └─ ResultsClient
│     ├─ Score card
│     │  ├─ Total score
│     │  ├─ Percentage
│     │  └─ Subject breakdown
│     ├─ Question-wise review
│     │  ├─ Question details
│     │  ├─ Your answer
│     │  ├─ Correct answer
│     │  ├─ Solution
│     │  └─ Explanation
│     ├─ Best attempt indicator
│     └─ Attempt again button
│
└─ /dashboard/leaderboard/[paperId]
   └─ LeaderboardComponent
      ├─ Top 100 entries
      ├─ User's rank (highlighted)
      ├─ Rank, Name, Score, Attempts
      └─ Refresh button


SESSION MANAGEMENT:

    SessionProvider (layout.tsx)
    │
    ├─→ Wraps entire app
    ├─→ Gets session via useSession()
    ├─→ Available to all child components
    │
    └─→ Used by:
        ├─ LoginPage → Check if authenticated
        ├─ DashboardPage → Check user
        ├─ ExamInterface → Get user ID
        └─ All API routes → getServerSession()
```

---

## 7. Database Query Performance

```
INDEXED QUERIES (Fast - O(log n)):

    db.users.find({ email: "..." })
    └─ Index: { email: 1 }

    db.papers.find({ paperId: "..." })
    └─ Index: { paperId: 1 }

    db.papers.find({ examType: "JEE-MAIN", paperType: "previous_year" })
    └─ Index: { examType: 1, paperType: 1 }

    db.questions.find({ examId: "..." })
    └─ Index: { examId: 1 }

    db.attempts.find({ studentId: "...", paperId: "..." })
    └─ Index: { studentId: 1, paperId: 1 }

    db.leaderboards.find({ paperId: "..." }).sort({ bestScore: -1 })
    └─ Index: { paperId: 1, bestScore: -1 }

    db.leaderboards.findOne({ paperId: "...", userId: "..." })
    └─ Index: { paperId: 1, userId: 1 } (UNIQUE)


NON-INDEXED QUERIES (Slow - O(n), avoid):

    db.questions.find({ text: /some regex/ })
    └─ No index on text field
    └─ Scans all documents
    └─ Use text search indexes if needed

    db.attempts.find().sort({ score: 1 })
    └─ Without WHERE clause
    └─ Scans entire collection
```

---

## 8. Error Handling Flow

```
API REQUEST
    │
    ├─→ Check authentication
    │   └─ getServerSession()
    │      ├─ If no session → Return 401 Unauthorized
    │      └─ If valid → Continue
    │
    ├─→ Validate input
    │   ├─ Check required fields
    │   └─ If missing → Return 400 Bad Request
    │
    ├─→ Check authorization
    │   ├─ canAccessPaper(userId, paperId)
    │   └─ If denied → Return 403 Forbidden
    │
    ├─→ Database operations
    │   ├─ Connect to DB
    │   ├─ Execute query
    │   ├─ If not found → Return 404 Not Found
    │   └─ If error → Return 500 Internal Error
    │
    └─→ Return success
        └─ Return 200 with data

STATUS CODES USED:

    200 OK              - Success
    400 Bad Request     - Invalid input
    401 Unauthorized    - Not logged in
    403 Forbidden       - Access denied
    404 Not Found       - Resource missing
    500 Server Error    - Database/system error
```

---

## 9. Real-time Features Timeline

```
EXAM START (t=0)
    │
    ├─→ User starts exam
    └─→ Timer starts: 180 minutes (for JEE Main)

t=0 to t=150:
    │
    └─→ Normal exam: Answer questions, auto-save every 30s

t=150 (10 minutes remaining):
    │
    ├─→ Timer shows: 09:59
    └─→ Show warning: "10 minutes remaining"

t=165 (5 minutes remaining):
    │
    ├─→ Timer shows: 04:59
    └─→ Show warning: "5 minutes remaining"

t=174 (1 minute remaining):
    │
    ├─→ Timer shows: 00:59
    └─→ Show warning: "1 minute remaining" (critical)

t=180 (Time's up):
    │
    ├─→ Timer shows: 00:00
    └─→ Auto-submit exam
        ├─→ POST /api/attempts/{attemptId}/submit
        └─→ Calculate score and redirect to results

AUTO-SAVE FREQUENCY:
    │
    ├─→ Every 30 seconds
    │   └─→ PUT /api/attempts/{attemptId}
    │       └─→ Save current answers array
    │
    └─→ On page unload
        └─→ Final save before leaving
```

---

## 10. Payment Gateway Integration (Future)

```
USER CLICKS "UPGRADE TO FULL ACCESS"
    │
    └─→ Redirect to /dashboard/exams/[examType]/payment
        │
        ├─→ Show payment page with details
        │  ├─ Exam: JEE Main
        │  ├─ Amount: ₹199
        │  ├─ What's included: [list]
        │  └─ Pay Now button
        │
        ├─→ User clicks "Pay Now"
        │   │
        │   ├─→ POST /api/payments/create-order
        │   │   ├─ Call Razorpay API
        │   │   ├─ Create order in Razorpay
        │   │   ├─ Get order ID and key
        │   │   └─ Return to frontend
        │   │
        │   └─→ Open Razorpay Payment Modal
        │       ├─ Display order details
        │       ├─ User enters payment method
        │       │  ├─ Credit/Debit card
        │       │  ├─ UPI
        │       │  ├─ Netbanking
        │       │  ├─ Wallet
        │       │  └─ More options
        │       │
        │       └─ Razorpay processes payment
        │
        ├─→ Payment Success/Failure
        │   │
        │   ├─→ SUCCESS:
        │   │   │
        │   │   ├─→ Razorpay callback to frontend
        │   │   │   ├─ Payment ID: pay_123456...
        │   │   │   └─ Signature: hex_hash...
        │   │   │
        │   │   ├─→ POST /api/payments/verify
        │   │   │   ├─ Verify signature with Razorpay secret
        │   │   │   ├─ Check with Razorpay API
        │   │   │   └─ Return verification result
        │   │   │
        │   │   ├─→ If verified:
        │   │   │   │
        │   │   │   ├─→ POST /api/enrollments
        │   │   │   │   ├─ examType: "JEE-MAIN"
        │   │   │   │   ├─ enrollmentType: "full"
        │   │   │   │   ├─ paymentId: "pay_123456"
        │   │   │   │   ├─ paymentAmount: 199
        │   │   │   │   └─ paymentDate: now
        │   │   │   │
        │   │   │   ├─→ Update user in DB
        │   │   │   │   └─ enrollments array updated
        │   │   │   │
        │   │   │   └─→ Show success message
        │   │   │       └─ "Enrollment successful!"
        │   │   │       └─ Redirect to dashboard
        │   │   │
        │   │   └─ Now user can:
        │   │       ├─ See all papers
        │   │       └─ Attempt each 3 times
        │   │
        │   └─→ FAILURE:
        │       │
        │       ├─→ Payment declined
        │       │   └─ Razorpay returns error
        │       │
        │       └─→ Show error to user
        │           └─ "Payment failed. Try again."


WEBHOOK (Optional - Future):
    │
    └─→ Razorpay sends webhook on payment
        ├─→ POST /api/payments/webhook
        │   ├─ Verify webhook signature
        │   ├─ Update enrollment if needed
        │   └─ Log transaction
        │
        └─→ Handles edge cases:
            ├─ Payment success but DB failed
            ├─ Duplicate payments
            └─ Payment refunds
```

---

These flow diagrams should give you a complete visual understanding of how all the pieces fit together! Use them as reference when implementing features or debugging issues.
