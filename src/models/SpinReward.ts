import mongoose, { Schema, model, models } from "mongoose";

export type SpinRewardDoc = mongoose.InferSchemaType<typeof SpinRewardSchema> & {
  _id: mongoose.Types.ObjectId;
};

const SpinRewardSchema = new Schema(
  {
    orderId: { type: String, required: true },
    email: { type: String, default: "" },
    rewardType: { type: String, enum: ["discount", "free_item", "bonus_points"], required: true },
    rewardValue: { type: String, required: true },
  },
  { timestamps: true },
);

SpinRewardSchema.index({ orderId: 1 }, { unique: true });

export const SpinRewardModel =
  (models.SpinReward as mongoose.Model<SpinRewardDoc>) || model("SpinReward", SpinRewardSchema);

