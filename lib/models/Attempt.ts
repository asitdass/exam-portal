import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IAttempt extends Document {
  studentId: string; // User._id
  paperId: string; // Paper._id
  paperType: string; // "previous_year" | "mock"
  attemptNumber: number; // 1, 2, or 3
  startTime: Date;
  endTime?: Date;
  submittedAt?: Date;
  answers: {
    questionId: mongoose.Types.ObjectId;
    selectedOption?: string; 
    status: string; // The NTA Color Code
    timeSpent: number;
  }[];
  isSubmitted: boolean;
  score: number;
  totalMarks: number;
  subjectWiseScore: {
    Physics?: number;
    Chemistry?: number;
    Maths?: number;
  };
  timeTaken: number; // minutes
  createdAt: Date;
}

const AttemptSchema = new Schema<IAttempt>({
  studentId: { type: String, required: true },
  paperId: { type: String, required: true },
  paperType: { type: String, enum: ['previous_year', 'mock'], required: true },
  attemptNumber: { type: Number, required: true, min: 1, max: 3 },
  startTime: { type: Date, default: Date.now },
  endTime: { type: Date },
  submittedAt: { type: Date },
  answers: [
    {
      questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question' },
      selectedOption: { type: String }, 
      status: { 
        type: String, 
        enum: ['not_visited', 'not_answered', 'answered', 'marked_for_review', 'answered_marked_for_review'],
        default: 'not_visited'
      },
      timeSpent: { type: Number, default: 0 } 
    }
  ],
  isSubmitted: { type: Boolean, default: false },
  score: { type: Number, default: 0 },
  totalMarks: { type: Number, default: 0 },
  subjectWiseScore: {
    Physics: { type: Number, default: 0 },
    Chemistry: { type: Number, default: 0 },
    Maths: { type: Number, default: 0 }
  },
  timeTaken: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

AttemptSchema.index({ studentId: 1, paperId: 1 });
AttemptSchema.index({ paperId: 1, score: -1 });

export const Attempt: Model<IAttempt> = mongoose.models.Attempt || mongoose.model('Attempt', AttemptSchema);