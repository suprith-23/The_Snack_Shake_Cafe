import mongoose, { Schema, model, models } from "mongoose";

export type ComboRuleDoc = mongoose.InferSchemaType<typeof ComboRuleSchema> & {
  _id: mongoose.Types.ObjectId;
};

const ComboRuleSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    mainCategory: { type: String, required: true },
    addonCategory: { type: String, required: true },
    discountPercent: { type: Number, default: 10 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export const ComboRuleModel =
  (models.ComboRule as mongoose.Model<ComboRuleDoc>) || model("ComboRule", ComboRuleSchema);

