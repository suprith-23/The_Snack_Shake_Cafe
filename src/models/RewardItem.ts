import mongoose, { Schema, model, models } from "mongoose";

export type RewardItemDoc = mongoose.InferSchemaType<typeof RewardItemSchema> & {
  _id: mongoose.Types.ObjectId;
};

const RewardItemSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    pointsCost: { type: Number, required: true, min: 1 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export const RewardItemModel =
  (models.RewardItem as mongoose.Model<RewardItemDoc>) ||
  model("RewardItem", RewardItemSchema);

