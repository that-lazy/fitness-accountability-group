import mongoose from 'mongoose';

const challengeSchema = new mongoose.Schema(
  {
    groupId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Group',
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    participants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    completed: {
      type: Map,
      of: Boolean,
      default: {},
    },
  },
  { timestamps: true }
);

challengeSchema.virtual('isActive').get(function isActive() {
  const now = new Date();
  return now >= this.startDate && now <= this.endDate;
});

export const Challenge = mongoose.model('Challenge', challengeSchema);
