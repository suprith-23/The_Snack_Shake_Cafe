import mongoose, { Schema, model, models } from "mongoose";

export type LoyaltyRuleDoc = mongoose.InferSchemaType<typeof LoyaltyRuleSchema> & {
  _id: mongoose.Types.ObjectId;
};

const LoyaltyRuleSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, default: "default" },
    pointsPerAmount: { type: Number, default: 1 }, // points per base amount
    baseAmount: { type: Number, default: 100 }, // e.g. 1 point per 100 INR
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

LoyaltyRuleSchema.index({ key: 1 }, { unique: true });

export const LoyaltyRuleModel =
  (models.LoyaltyRule as mongoose.Model<LoyaltyRuleDoc>) ||
  model("LoyaltyRule", LoyaltyRuleSchema);

