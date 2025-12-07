import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IMarkingScheme {
  correct: number;
  incorrect: number; // negative marking
  unanswered: number;
}

export interface IPaper extends Document {
  examType: string; // "JEE-MAIN"
  paperType: 'previous_year' | 'mock';
  paperId: string; // Unique: "JEE-MAIN-2024-JAN-27-S1" or "JEE-MAIN-MOCK-1"
  title: string;
  year?: number; // For previous year papers
  shift?: string; // "S1", "S2", etc.
  mockNumber?: number; // For mock tests
  duration: number; // minutes
  totalQuestions: number;
  subjects: string[]; // ["Physics", "Chemistry", "Maths"]
  markingScheme: IMarkingScheme;
  isFree: boolean; // Is this paper available in free tier?
  isActive: boolean;
  createdAt: Date;
}

const MarkingSchemeSchema = new Schema<IMarkingScheme>({
  correct: { type: Number, required: true },
  incorrect: { type: Number, required: true },
  unanswered: { type: Number, default: 0 }
});

const PaperSchema = new Schema<IPaper>({
  examType: { type: String, required: true },
  paperType: { type: String, enum: ['previous_year', 'mock'], required: true },
  paperId: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  year: { type: Number },
  shift: { type: String },
  mockNumber: { type: Number },
  duration: { type: Number, required: true },
  totalQuestions: { type: Number, required: true },
  subjects: [{ type: String }],
  markingScheme: { type: MarkingSchemeSchema, required: true },
  isFree: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

PaperSchema.index({ examType: 1, paperType: 1 });
PaperSchema.index({ paperId: 1 });

export const Paper: Model<IPaper> = mongoose.models.Paper || mongoose.model('Paper', PaperSchema);

