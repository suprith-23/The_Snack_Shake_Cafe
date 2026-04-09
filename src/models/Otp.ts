import mongoose, { Schema, model, models } from "mongoose";

export type OtpDoc = mongoose.InferSchemaType<typeof OtpSchema> & {
  _id: mongoose.Types.ObjectId;
};

const OtpSchema = new Schema(
  {
    email: { type: String, required: true },
    code: { type: String, required: true },
    createdAt: { type: Date, default: Date.now, expires: 300 }, // Expires in 5 minutes (300 seconds)
  }
);

OtpSchema.index({ email: 1 });

export const OtpModel = (models.Otp as mongoose.Model<OtpDoc>) || model("Otp", OtpSchema);
