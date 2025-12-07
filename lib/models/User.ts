import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IEnrollment {
  examType: string; // "JEE-MAIN", "CAT", etc.
  enrollmentType: 'free' | 'full';
  enrolledAt: Date;
  paymentId?: string; // For full access
  paymentAmount?: number;
  paymentDate?: Date;
}

export interface IUser extends Document {
  email: string;
  name: string;
  image?: string;
  enrollments: IEnrollment[];
  createdAt: Date;
  updatedAt: Date;
}

const EnrollmentSchema = new Schema<IEnrollment>({
  examType: { type: String, required: true },
  enrollmentType: { type: String, enum: ['free', 'full'], required: true },
  enrolledAt: { type: Date, default: Date.now },
  paymentId: { type: String },
  paymentAmount: { type: Number },
  paymentDate: { type: Date }
});

const UserSchema = new Schema<IUser>({
  email: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  image: { type: String },
  enrollments: [EnrollmentSchema],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

UserSchema.index({ email: 1 });

export const User: Model<IUser> = mongoose.models.User || mongoose.model('User', UserSchema);

