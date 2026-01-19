# Database Schema Diagrams & Relationships

## 1. Entity Relationship Diagram (Conceptual)

```
┌─────────────┐
│    USER     │
├─────────────┤
│ _id (PK)    │
│ email (U)   │
│ name        │
│ image       │
│ enrollments │──┐
│ createdAt   │  │
│ updatedAt   │  │
└─────────────┘  │
                 │ 1...* (embedded)
                 │
        ┌────────▼──────────┐
        │  ENROLLMENT       │
        ├───────────────────┤
        │ examType (FK)     │
        │ enrollmentType    │
        │ enrolledAt        │
        │ paymentId         │
        │ paymentAmount     │
        │ paymentDate       │
        └───────────────────┘
                 │
                 │ references
                 │
        ┌────────▼──────────┐
        │   EXAM            │
        ├───────────────────┤
        │ _id (PK)          │
        │ examType (U)      │
        │ name              │
        │ description       │
        │ price             │
        │ isActive          │
        │ createdAt         │
        └───────────────────┘
                 │
                 │ 1...* (by examType)
                 │
        ┌────────▼──────────┐
        │   PAPER           │
        ├───────────────────┤
        │ _id (PK)          │
        │ paperId (U)       │
        │ examType (FK)     │
        │ paperType         │
        │ title             │
        │ year              │
        │ shift             │
        │ mockNumber        │
        │ duration          │
        │ totalQuestions    │
        │ subjects[]        │
        │ markingScheme{}   │
        │ isFree            │
        │ isActive          │
        │ createdAt         │
        └───────────────────┘
           │              │
           │              │
        1..*          1..*
           │              │
    ┌──────▼────┐  ┌──────▼──────┐
    │ QUESTION  │  │   ATTEMPT   │
    ├───────────┤  ├─────────────┤
    │ _id (PK)  │  │ _id (PK)    │
    │ text      │  │ studentId   │
    │ options[] │  │ paperId (FK)│
    │ correct   │  │ attemptNum  │
    │ subject   │  │ startTime   │
    │ examId(FK)│  │ endTime     │
    │ type      │  │ submittedAt │
    │ marks     │  │ answers[]{  │
    │ solution  │  │   questionId│
    │ explntn   │  │   selected  │
    │ concepts[]│  │   status    │
    └───────────┘  │   timeSpent │
         ▲         │ }           │
         │         │ isSubmitted │
         │         │ score       │
         └─────────┤ totalMarks  │
         FK (in    │ subject...  │
         answers)  │ timeTaken   │
                   │ createdAt   │
                   └─────────────┘
                        │
                        │ 1 best score
                        │
                   ┌────▼────────┐
                   │ LEADERBOARD │
                   ├─────────────┤
                   │ _id (PK)    │
                   │ paperId(FK) │
                   │ userId(FK)  │
                   │ bestScore   │
                   │ bestAttemId │
                   │ totalAttempt│
                   │ rank        │
                   │ lastUpdated │
                   └─────────────┘
```

---

## 2. Data Type Reference

### Primitive Types
| Field | Type | Example | Notes |
|-------|------|---------|-------|
| String | String | "JEE-MAIN" | Text fields |
| Number | Int/Float | 199, 4.5 | Amounts, scores |
| Boolean | Boolean | true/false | Flags |
| Date | ISODate | 2024-01-27T10:00:00Z | Timestamps |
| ObjectId | ObjectId | ObjectId(...) | MongoDB references |
| Array | Array | [...] | Collections |
| Object | Object/Document | {...} | Nested data |

### Custom Types
| Type | Fields | Example |
|------|--------|---------|
| **Enrollment** | examType, enrollmentType, enrolledAt, paymentId, paymentAmount, paymentDate | `{examType: "JEE-MAIN", enrollmentType: "free"}` |
| **Option** | id, text | `{id: "A", text: "Option A"}` |
| **MarkingScheme** | correct, incorrect, unanswered | `{correct: 4, incorrect: -1, unanswered: 0}` |
| **Answer** | questionId, selectedOption, status, timeSpent | `{questionId: ObjectId(...), selectedOption: "B", status: "answered", timeSpent: 120}` |

---

## 3. Collection Relationships & Cardinality

### User ↔ Enrollment (1 : Many)
- One user has multiple enrollments
- Embedded as array in User document
- Enrollment references Exam via examType

### Exam ↔ Paper (1 : Many)
- One exam type has many papers
- Papers reference Exam via examType field
- Papers are identified by paperId (unique)

### Paper ↔ Question (1 : Many)
- One paper has many questions
- Questions reference Paper via examId field
- All questions for a paper share same examId

### User ↔ Attempt (1 : Many)
- One user makes many attempts
- Attempts reference User via studentId
- Max 3 attempts per paper per user

### Attempt ↔ Question (Many : Many through Answer)
- One attempt has many answers
- Answers embedded in Attempt
- Each answer references a Question via questionId

### Paper ↔ Leaderboard (1 : Many)
- One paper has one leaderboard entry per user
- Multiple users compete on same paper
- Leaderboard references Paper via paperId

### Attempt ↔ Leaderboard
- Best Attempt of user on paper
- Leaderboard points to best Attempt
- Updated after each exam submission

---

## 4. Query Patterns

### Find All Exams
```javascript
db.exams.find({ isActive: true })
```

### Find Papers by Exam Type
```javascript
db.papers.find({ 
  examType: "JEE-MAIN", 
  isActive: true 
}).sort({ year: -1, mockNumber: 1 })
```

### Find Free Papers for User
```javascript
db.papers.find({ 
  examType: "JEE-MAIN", 
  isFree: true, 
  isActive: true 
}).limit(2)
```

### Find User Enrollments
```javascript
db.users.findOne({ email: "user@example.com" })
.projection({ enrollments: 1 })
```

### Check Enrollment Status
```javascript
db.users.findOne({ 
  email: "user@example.com",
  "enrollments.examType": "JEE-MAIN"
})
```

### Find Questions for Paper
```javascript
db.questions.find({ 
  examId: "JEE-MAIN-2024-JAN-27-S1" 
}).sort({ subject: 1 })
```

### Find User Attempts for Paper
```javascript
db.attempts.find({ 
  studentId: ObjectId(...), 
  paperId: "JEE-MAIN-2024-JAN-27-S1",
  isSubmitted: true 
}).sort({ createdAt: -1 })
```

### Get Leaderboard for Paper
```javascript
db.leaderboards.find({ 
  paperId: "JEE-MAIN-2024-JAN-27-S1" 
})
.sort({ bestScore: -1, lastUpdated: 1 })
.limit(100)
```

### Get User Rank for Paper
```javascript
db.leaderboards.findOne({ 
  paperId: "JEE-MAIN-2024-JAN-27-S1",
  userId: ObjectId(...)
})
```

### Find Best Attempt for User on Paper
```javascript
db.attempts.findOne({ 
  studentId: ObjectId(...),
  paperId: "JEE-MAIN-2024-JAN-27-S1",
  isSubmitted: true 
}).sort({ score: -1 })
```

---

## 5. Indexing Strategy

### User Collection
```javascript
// Single field indexes
db.users.createIndex({ email: 1 }, { unique: true })

// Query: Find user by email (auth)
// Benefit: O(log n) instead of O(n) scan
```

### Exam Collection
```javascript
db.exams.createIndex({ examType: 1 }, { unique: true })
// Query: Find exam by type
```

### Paper Collection
```javascript
// Composite index for filtering papers
db.papers.createIndex({ examType: 1, paperType: 1 })

// Unique index for paper ID
db.papers.createIndex({ paperId: 1 }, { unique: true })

// Queries:
// 1. Find all papers of exam type
// 2. Find paper by unique ID
```

### Question Collection
```javascript
db.questions.createIndex({ examId: 1 })

// Query: Get all questions for a paper
// Benefit: Quick fetch of ~90 questions
```

### Attempt Collection
```javascript
// For fetching user's attempts
db.attempts.createIndex({ studentId: 1, paperId: 1 })

// For leaderboard calculation
db.attempts.createIndex({ paperId: 1, score: -1 })

// Queries:
// 1. Get all attempts by user on paper
// 2. Sort by score for leaderboard
```

### Leaderboard Collection
```javascript
// For ranking calculation
db.leaderboards.createIndex({ paperId: 1, bestScore: -1 })

// Unique constraint
db.leaderboards.createIndex(
  { paperId: 1, userId: 1 }, 
  { unique: true }
)

// Queries:
// 1. Get paper's leaderboard sorted by score
// 2. Find user's entry (no duplicates)
```

---

## 6. Data Flow During Exam

### 1. Start Exam
```
POST /api/attempts
├─ Verify enrollment (canAccessPaper)
├─ Create Attempt document
│  ├─ studentId = user ID
│  ├─ paperId = paper ID
│  ├─ answers = [] (for each question)
│  └─ startTime = now
└─ Return attempt ID

GET /api/papers/{paperId}/questions
├─ Fetch Paper document
├─ Fetch all Questions (without answers)
└─ Send to frontend
```

### 2. Answer Question
```
Frontend State Update
├─ Update answers array
├─ Change status: "not_visited" → "answered"
└─ Calculate timeSpent
```

### 3. Auto-Save (every 30s)
```
PUT /api/attempts/{attemptId}
├─ Update answers array
└─ Keep startTime unchanged
```

### 4. Submit Exam
```
POST /api/attempts/{attemptId}/submit
├─ Mark isSubmitted = true
├─ Calculate score
│  ├─ Fetch all questions
│  ├─ Compare answers with correctOption
│  ├─ Apply marking scheme
│  └─ Update score, totalMarks
├─ Update leaderboard
│  ├─ Find/create leaderboard entry
│  ├─ Update bestScore if higher
│  └─ Recalculate ranks
└─ Return results
```

### 5. View Results
```
GET /api/results/{attemptId}
├─ Fetch Attempt
├─ Fetch Paper
├─ Fetch all Questions (with answers)
├─ Calculate metrics
│  ├─ Correct/incorrect/unanswered count
│  ├─ Subject-wise scores
│  └─ Best attempt tracking
└─ Return detailed results
```

---

## 7. Consistency Guarantees

### Attempt ↔ Paper
- **Invariant**: Every Attempt must reference an existing Paper
- **Enforcement**: 
  - API validates paperId before creating attempt
  - Question existence check before attempt creation
  
### Attempt ↔ Question
- **Invariant**: Every answer's questionId must exist in Questions
- **Enforcement**:
  - Create answers array with all question IDs upfront
  - No additional questions can be added during exam

### User ↔ Enrollment
- **Invariant**: User can only have one enrollment per examType
- **Enforcement**:
  - Check existing enrollment before creating
  - Handle upgrades separately

### Leaderboard Uniqueness
- **Invariant**: Unique combination of (paperId, userId)
- **Enforcement**:
  - Database unique compound index
  - findOneAndUpdate with upsert

---

## 8. Sample Data Insertion

### Create Exam
```javascript
db.exams.insertOne({
  examType: "JEE-MAIN",
  name: "Prepare for JEE Main",
  description: "Access previous year papers and mock tests for JEE Main examination",
  price: 199,
  isActive: true,
  createdAt: new Date()
})
```

### Create Paper
```javascript
db.papers.insertOne({
  examType: "JEE-MAIN",
  paperType: "previous_year",
  paperId: "JEE-MAIN-2024-JAN-27-S1",
  title: "JEE Main January 27, 2024 Shift 1",
  year: 2024,
  shift: "S1",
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

### Create Questions (bulk)
```javascript
const questions = [
  {
    text: "What is the SI unit of force?",
    options: [
      { id: "A", text: "Dyne" },
      { id: "B", text: "Newton" },
      { id: "C", text: "Erg" },
      { id: "D", text: "Joule" }
    ],
    correctOption: "B",
    subject: "Physics",
    examId: "JEE-MAIN-2024-JAN-27-S1",
    questionType: "MCQ",
    marks: 4,
    solution: "...",
    explanation: "...",
    concepts: ["Force", "Mechanics"]
  },
  // ... more questions
]

db.questions.insertMany(questions)
```

### User Free Enrollment
```javascript
db.users.findOneAndUpdate(
  { email: "student@example.com" },
  {
    $push: {
      enrollments: {
        examType: "JEE-MAIN",
        enrollmentType: "free",
        enrolledAt: new Date()
      }
    }
  },
  { new: true }
)
```

### User Full Access Enrollment
```javascript
db.users.findOneAndUpdate(
  { email: "student@example.com" },
  {
    $set: {
      "enrollments.$[elem].enrollmentType": "full",
      "enrollments.$[elem].paymentId": "pay_123456",
      "enrollments.$[elem].paymentAmount": 199,
      "enrollments.$[elem].paymentDate": new Date()
    }
  },
  { 
    arrayFilters: [{ "elem.examType": "JEE-MAIN" }],
    new: true 
  }
)
```

---

## 9. Storage Estimation

### Document Size Estimates

| Collection | Avg Doc Size | Est. Count | Est. Total Size |
|------------|--------------|-----------|-----------------|
| Users | 2 KB | 10,000 | 20 MB |
| Exams | 500 B | 5 | 2.5 KB |
| Papers | 1 KB | 200 | 200 MB |
| Questions | 2 KB | 18,000 | 36 GB |
| Attempts | 50 KB | 100,000 | 5 GB |
| Leaderboard | 500 B | 2,000,000 | 1 GB |

**Total Estimate**: ~42 GB (with 100k users, 18k questions)

---

## 10. Backup & Recovery

### MongoDB Backup
```bash
# Using mongodump
mongodump --uri "mongodb+srv://user:pass@cluster.mongodb.net" \
          --out ./backups/exam-portal

# Using MongoDB Atlas backup
# Snapshots automatically created daily
# Can restore from specific point-in-time
```

### Restore from Backup
```bash
mongorestore --uri "mongodb+srv://user:pass@cluster.mongodb.net" \
             ./backups/exam-portal
```

---

This detailed schema documentation covers all aspects of the database design, relationships, query patterns, and practical examples for managing the exam portal database!
