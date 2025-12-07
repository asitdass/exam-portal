import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IQuestion extends Document {
  text: string;            // The Question Text (can contain LaTeX)
  options: { 
    id: string;            // "A", "B", "C", "D"
    text: string;          // Option Text
  }[];
  correctOption: string;   // "B" - stored securely
  subject: string;         // "Physics", "Chemistry", "Maths"
  examId: string;          // References Paper.paperId
  questionType: "MCQ" | "NUMERICAL";
  marks: number;
  solution?: string;       // Detailed solution
  explanation?: string;    // Step-by-step explanation
  concepts?: string[];     // Related concepts
}

const QuestionSchema = new Schema<IQuestion>({
  text: { type: String, required: true },
  options: [
    {
      id: { type: String, required: true },
      text: { type: String, required: true }
    }
  ],
  // select: false ensures the answer isn't sent to the frontend automatically (Anti-Cheat)
  correctOption: { type: String, required: true, select: false }, 
  subject: { type: String, required: true },
  examId: { type: String, required: true, index: true },
  questionType: { type: String, enum: ['MCQ', 'NUMERICAL'], default: 'MCQ' },
  marks: { type: Number, default: 4 },
  solution: { type: String },
  explanation: { type: String },
  concepts: [{ type: String }]
});

// Check if model exists before creating (prevents Hot Reload errors)
export const Question: Model<IQuestion> = mongoose.models.Question || mongoose.model('Question', QuestionSchema);