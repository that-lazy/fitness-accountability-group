import mongoose from 'mongoose';

const inviteCodeGenerator = () => Math.random().toString(36).slice(2, 8).toUpperCase();

const groupSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
      },
    ],
    inviteCode: {
      type: String,
      unique: true,
      default: inviteCodeGenerator,
    },
  },
  { timestamps: true }
);

groupSchema.methods.generateInviteCode = function generateInviteCode() {
  this.inviteCode = inviteCodeGenerator();
  return this.inviteCode;
};

export const Group = mongoose.model('Group', groupSchema);
