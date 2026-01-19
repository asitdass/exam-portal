# Exam Portal - Developer Quick Reference & Implementation Guide

## 🚀 Quick Start Commands

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm build

# Run production server
npm start

# Lint code
npm run lint
```

---

## 📋 Pre-Development Checklist

- [ ] Environment variables set in `.env.local`
- [ ] MongoDB connection tested via `/api/test-db`
- [ ] Google OAuth credentials configured
- [ ] Node.js 18+ installed
- [ ] Access to database (Atlas or local)

---

## 🔌 Common Development Tasks

### 1. Testing a New API Endpoint

**Using Thunder Client / Postman:**

```http
POST http://localhost:3000/api/enrollments
Authorization: Bearer {session_token}
Content-Type: application/json

{
  "examType": "JEE-MAIN",
  "enrollmentType": "free"
}
```

**Using Curl:**
```bash
curl -X GET http://localhost:3000/api/enrollments \
  -H "Authorization: Bearer your_token" \
  -H "Content-Type: application/json"
```

---

### 2. Adding Sample Data to Database

**Using MongoDB Compass (GUI):**
1. Connect to your MongoDB URI
2. Create new database: `examportal`
3. Create collections: `users`, `exams`, `papers`, `questions`, `attempts`, `leaderboards`
4. Insert documents manually

**Using mongosh (CLI):**
```bash
# Connect to MongoDB
mongosh "mongodb+srv://username:password@cluster.mongodb.net/examportal"

# Create sample exam
db.exams.insertOne({
  examType: "JEE-MAIN",
  name: "Prepare for JEE Main",
  description: "15+ years of previous papers and 10 mock tests",
  price: 199,
  isActive: true,
  createdAt: new Date()
})

# Create sample paper
db.papers.insertOne({
  examType: "JEE-MAIN",
  paperType: "previous_year",
  paperId: "JEE-MAIN-2024-JAN-27-S1",
  title: "JEE Main Jan 27, 2024 Shift 1",
  year: 2024,
  shift: "S1",
  duration: 180,
  totalQuestions: 90,
  subjects: ["Physics", "Chemistry", "Maths"],
  markingScheme: { correct: 4, incorrect: -1, unanswered: 0 },
  isFree: true,
  isActive: true,
  createdAt: new Date()
})

# Create sample questions
db.questions.insertMany([
  {
    text: "A body is thrown vertically upward with velocity v. Find max height?",
    options: [
      { id: "A", text: "v²/2g" },
      { id: "B", text: "v²/g" },
      { id: "C", text: "2v²/g" },
      { id: "D", text: "v/g" }
    ],
    correctOption: "A",
    subject: "Physics",
    examId: "JEE-MAIN-2024-JAN-27-S1",
    questionType: "MCQ",
    marks: 4,
    solution: "Using v² = u² - 2gh, at max height v=0, so h = u²/2g = v²/2g",
    explanation: "Kinematics equation application",
    concepts: ["Kinematics", "Motion"]
  }
  // ... add more questions
])
```

---

### 3. Testing Authentication Flow

**Manual Testing:**
1. Go to `http://localhost:3000`
2. Should redirect to `/login`
3. Click "Continue with Google"
4. Complete Google authentication
5. Should redirect to `/dashboard`
6. Check user created in MongoDB

**Checking Session:**
```javascript
// In browser console
const response = await fetch('/api/auth/session')
const session = await response.json()
console.log(session)
```

---

### 4. Testing Enrollment

**Free Enrollment:**
```bash
curl -X POST http://localhost:3000/api/enrollments \
  -H "Content-Type: application/json" \
  -b "cookies.txt" \
  -d '{"examType":"JEE-MAIN","enrollmentType":"free"}'
```

**Check Enrollment:**
```bash
curl http://localhost:3000/api/enrollments \
  -b "cookies.txt"
```

---

### 5. Starting an Exam

**Step 1: Get Available Papers**
```bash
curl http://localhost:3000/api/papers?examType=JEE-MAIN \
  -b "cookies.txt"
```

**Step 2: Get Questions**
```bash
curl http://localhost:3000/api/papers/JEE-MAIN-2024-JAN-27-S1/questions \
  -b "cookies.txt"
```

**Step 3: Create Attempt**
```bash
curl -X POST http://localhost:3000/api/attempts \
  -H "Content-Type: application/json" \
  -b "cookies.txt" \
  -d '{"paperId":"JEE-MAIN-2024-JAN-27-S1"}'
```

**Step 4: Submit Exam**
```bash
curl -X POST http://localhost:3000/api/attempts/{attemptId}/submit \
  -H "Content-Type: application/json" \
  -b "cookies.txt" \
  -d '{"answers":[...]}'
```

---

## 📂 File Location Reference

### Want to modify...

| What | Where | File |
|------|-------|------|
| Login page UI | Components | `app/login/page.tsx` |
| Dashboard layout | Components | `app/dashboard/page.tsx` |
| Exam interface | Components | `components/exam/ExamInterface.tsx` |
| Timer functionality | Components | `components/exam/Timer.tsx` |
| Enrollment logic | API + Utils | `app/api/enrollments/route.ts` + `lib/utils/enrollment.ts` |
| Score calculation | Utils | `lib/utils/scoring.ts` |
| Leaderboard logic | Utils | `lib/utils/leaderboard.ts` |
| User model | Database | `lib/models/User.ts` |
| Attempt model | Database | `lib/models/Attempt.ts` |
| Authentication | API | `app/api/auth/[...nextauth]/route.ts` |
| Styling | Global | `app/globals.css` |

---

## 🐛 Debugging Guide

### Issue: "Unauthorized" on API Call

**Cause**: User not authenticated or session expired

**Solution**:
1. Check if user is logged in: `GET /api/auth/session`
2. Check if session cookie exists in browser DevTools
3. Verify `NEXTAUTH_SECRET` is set
4. Re-login and try again

---

### Issue: "Paper not found" when accessing questions

**Cause**: Paper doesn't exist in database

**Solution**:
1. Verify paper ID is correct
2. Check MongoDB: `db.papers.findOne({ paperId: "..." })`
3. Ensure paper is created before accessing
4. Check if `isActive` is true

---

### Issue: Score showing as 0 after submission

**Cause**: Questions not found or answers not saved

**Solution**:
1. Check if questions exist: `db.questions.find({ examId: "..." })`
2. Verify answers are in attempt: `db.attempts.findOne({ _id: ObjectId(...) })`
3. Check if `correctOption` field exists (might be hidden)
4. Run score calculation manually:
   ```javascript
   db.questions.find({ examId: "JEE-MAIN-2024-JAN-27-S1" }, { correctOption: 1 })
   ```

---

### Issue: Leaderboard showing old ranks

**Cause**: Ranks not recalculated after submission

**Solution**:
1. Check leaderboard entry: `db.leaderboards.findOne({ paperId: "...", userId: "..." })`
2. Verify `updateLeaderboard` was called
3. Run manual rank recalculation:
   ```javascript
   const entries = db.leaderboards.find({ paperId: "..." })
     .sort({ bestScore: -1, lastUpdated: 1 })
   entries.forEach((entry, index) => {
     db.leaderboards.updateOne({ _id: entry._id }, { $set: { rank: index + 1 } })
   })
   ```

---

### Issue: Questions showing correct answers before submission

**Cause**: `correctOption` not hidden in API response

**Solution**:
1. Add `.select('-correctOption')` to Question query:
   ```typescript
   const questions = await Question.find({ examId: paperId })
     .select('-correctOption')
   ```
2. Only fetch with answers after submission in `/api/results`

---

## 📊 Database Debugging Queries

### Check User Data
```javascript
// Find user by email
db.users.findOne({ email: "user@example.com" })

// Find all enrolled users
db.users.find({ "enrollments": { $exists: true, $ne: [] } })

// Count users by exam enrollment
db.users.aggregate([
  { $unwind: "$enrollments" },
  { $group: { _id: "$enrollments.examType", count: { $sum: 1 } } }
])
```

### Check Attempts & Scores
```javascript
// Find all attempts for a user
db.attempts.find({ studentId: ObjectId(...) })

// Find highest score for a paper
db.attempts.findOne(
  { paperId: "JEE-MAIN-2024-JAN-27-S1", isSubmitted: true },
  { score: 1 }
).sort({ score: -1 })

// Count attempts per paper
db.attempts.aggregate([
  { $group: { _id: "$paperId", attempts: { $sum: 1 } } }
])
```

### Check Leaderboard
```javascript
// Top 10 on a paper
db.leaderboards.find({ paperId: "JEE-MAIN-2024-JAN-27-S1" })
  .sort({ bestScore: -1 })
  .limit(10)

// User rank
db.leaderboards.findOne({
  paperId: "JEE-MAIN-2024-JAN-27-S1",
  userId: ObjectId(...)
}).projection({ rank: 1 })
```

### Check Questions
```javascript
// Questions in a paper
db.questions.find({ examId: "JEE-MAIN-2024-JAN-27-S1" })

// Count questions per subject
db.questions.aggregate([
  { $match: { examId: "JEE-MAIN-2024-JAN-27-S1" } },
  { $group: { _id: "$subject", count: { $sum: 1 } } }
])
```

---

## 🎯 Implementation Checklists

### Adding a New Exam Type

- [ ] Create exam in database
- [ ] Create papers for exam
- [ ] Add questions for each paper
- [ ] Mark some papers as `isFree`
- [ ] Test free enrollment
- [ ] Test paid enrollment (mock)
- [ ] Verify in dashboard

### Adding a New Feature

- [ ] Design database schema
- [ ] Create/update models
- [ ] Add API endpoint(s)
- [ ] Implement business logic
- [ ] Create React component(s)
- [ ] Add styling with Tailwind
- [ ] Test authentication
- [ ] Test with real data
- [ ] Error handling
- [ ] Add to documentation

### Testing Exam Submission

- [ ] Create test paper with 5 questions
- [ ] Create test user
- [ ] Enroll user
- [ ] Start exam
- [ ] Answer all questions
- [ ] Submit exam
- [ ] Verify score calculation
- [ ] Check leaderboard update
- [ ] View results

---

## 🚨 Common Pitfalls to Avoid

1. **Sending answers to frontend before submission**
   - ❌ Don't: `SELECT *` from questions
   - ✅ Do: Use `.select('-correctOption')`

2. **Creating multiple connections to MongoDB**
   - ❌ Don't: `mongoose.connect()` in every API route
   - ✅ Do: Use `dbConnect()` helper with caching

3. **Not checking enrollment before paper access**
   - ❌ Don't: Allow any user to see any paper
   - ✅ Do: Call `canAccessPaper()` before sending questions

4. **Hardcoding values in components**
   - ❌ Don't: `const maxAttempts = 3`
   - ✅ Do: Fetch from Paper or config

5. **Not validating user ID in results endpoint**
   - ❌ Don't: Return any attempt results
   - ✅ Do: Check `attempt.studentId === session.user.id`

6. **Incorrect attempt numbering**
   - ❌ Don't: Use array index
   - ✅ Do: Count submitted attempts and increment

7. **Not updating leaderboard immediately**
   - ❌ Don't: Batch leaderboard updates
   - ✅ Do: Update immediately after score calculation

---

## 🔐 Security Checklist

- [ ] All API routes check `getServerSession()`
- [ ] User ID validation on personal data endpoints
- [ ] Correct answers hidden until after submission
- [ ] Enrollment verified before paper access
- [ ] Rate limiting on payment endpoints (TODO)
- [ ] Input validation on all POST/PUT endpoints (TODO)
- [ ] HTTPS in production
- [ ] NEXTAUTH_SECRET is strong and secret
- [ ] Google OAuth secrets not exposed
- [ ] MongoDB credentials in .env.local, not in code

---

## 🚀 Deployment Checklist

- [ ] Build test: `npm run build`
- [ ] No console errors or warnings
- [ ] Linting passes: `npm run lint`
- [ ] Database backups configured
- [ ] Environment variables set in production
- [ ] NEXTAUTH_URL matches domain
- [ ] Google OAuth URIs updated
- [ ] Razorpay credentials configured (if enabled)
- [ ] Error logging configured
- [ ] Monitor page load times

---

## 📈 Performance Tips

1. **Database Queries**
   - Use proper indexes
   - Avoid N+1 queries
   - Limit fields returned
   - Use `.lean()` for read-only data

2. **Frontend**
   - Lazy load components
   - Memoize expensive calculations
   - Use Code Splitting
   - Cache paper/exam data

3. **API**
   - Add pagination for large lists
   - Compress responses
   - Use caching headers
   - Batch operations when possible

4. **Images/Media**
   - Optimize question images
   - Use image CDN
   - Lazy load images

---

## 📚 Additional Resources

| Resource | Link | Purpose |
|----------|------|---------|
| Next.js Docs | https://nextjs.org/docs | Framework documentation |
| MongoDB Docs | https://docs.mongodb.com | Database reference |
| Mongoose Docs | https://mongoosejs.com | ORM documentation |
| NextAuth Docs | https://next-auth.js.org | Authentication reference |
| Tailwind CSS | https://tailwindcss.com | Styling utility |
| TypeScript | https://www.typescriptlang.org | Language documentation |

---

## 💡 Example: Adding a New Feature (Exam Timer Warnings)

### Step 1: Update UI
```tsx
// components/exam/Timer.tsx
if (timeRemaining === 600) {
  showWarning("10 minutes remaining")
}
if (timeRemaining === 300) {
  showWarning("5 minutes remaining")
}
if (timeRemaining === 60) {
  showWarning("1 minute remaining")
}
```

### Step 2: Test
- Navigate to exam
- Wait/fast-forward to 10 min mark
- Verify warning appears

### Step 3: Document
- Add to feature list in README
- Update PLAN.md if needed
- Add to ARCHITECTURE.md

---

## 🎓 Understanding Key Concepts

### JWT Session vs Database Session
- **JWT (Used Here)**: Token stored in cookie, user info in JWT
- **Database**: Session ID stored, data looked up on each request
- **Why JWT**: Stateless, scales better, faster

### Mongoose Caching in Global
```typescript
// lib/db.ts
let cached = global.mongoose  // Prevents new connections
cached.promise = mongoose.connect(...)
```

### NextAuth Callbacks Flow
```
User Login → signIn() → session() → JWT (in cookies)
            ↓
         Create User in DB
            ↓
       Attach user ID to session
```

### Score Calculation Logic
```
For each answer:
  If correct → score += 4
  If wrong → score += -1
  If blank → score += 0

totalMarks = questions × 4 (max for each)
percentage = (score / totalMarks) × 100
```

---

## 🔄 Data Migration Guide

### Migrating from Free to Full Access

```javascript
// For a user already on free tier
db.users.findOneAndUpdate(
  { email: "user@example.com" },
  {
    $set: {
      "enrollments.$[elem].enrollmentType": "full",
      "enrollments.$[elem].paymentId": "pay_2024_123",
      "enrollments.$[elem].paymentAmount": 199,
      "enrollments.$[elem].paymentDate": new Date()
    }
  },
  { arrayFilters: [{ "elem.examType": "JEE-MAIN" }] }
)
```

---

This guide should help you develop features effectively! Refer to specific sections based on what you're working on.
