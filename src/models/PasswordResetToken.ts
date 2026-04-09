import mongoose, { Schema, model, models } from "mongoose";

export type PasswordResetTokenDoc = mongoose.InferSchemaType<typeof PasswordResetTokenSchema> & {
  _id: mongoose.Types.ObjectId;
};

const PasswordResetTokenSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    tokenHash: { type: String, required: true, unique: true, index: true },
    expiresAt: { type: Date, required: true, index: true },
    usedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

PasswordResetTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const PasswordResetTokenModel =
  (models.PasswordResetToken as mongoose.Model<PasswordResetTokenDoc>) ||
  model("PasswordResetToken", PasswordResetTokenSchema);
