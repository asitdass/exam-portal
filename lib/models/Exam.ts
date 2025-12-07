import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IExam extends Document {
  examType: string; // "JEE-MAIN", "CAT", "NEET"
  name: string; // "Prepare for JEE Main"
  description: string;
  price: number; // 199
  isActive: boolean;
  createdAt: Date;
}

const ExamSchema = new Schema<IExam>({
  examType: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true, default: 199 },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

ExamSchema.index({ examType: 1 });

export const Exam: Model<IExam> = mongoose.models.Exam || mongoose.model('Exam', ExamSchema);

