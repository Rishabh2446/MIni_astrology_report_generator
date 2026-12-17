import mongoose from 'mongoose';

const birthDetailsSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },
    dateOfBirth: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/
    },
    timeOfBirth: {
      type: String,
      required: true,
      match: /^([01]\d|2[0-3]):[0-5]\d$/
    },
    placeOfBirth: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120
    }
  },
  { timestamps: true }
);

export default mongoose.model('BirthDetails', birthDetailsSchema);
