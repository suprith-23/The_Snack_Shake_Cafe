import mongoose, { Schema, model, models } from "mongoose";

export type CouponDoc = mongoose.InferSchemaType<typeof CouponSchema> & {
  _id: mongoose.Types.ObjectId;
};

const CouponSchema = new Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    kind: { type: String, enum: ["percent", "fixed", "free_item"], required: true },
    value: { type: Number, required: true, min: 0 },
    minOrderAmount: { type: Number, default: 0 },
    maxDiscount: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
    customerEmail: { type: String, trim: true, lowercase: true },
    title: { type: String, default: "", trim: true },
    expiresAt: { type: Date, default: null },
    usedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

export const CouponModel =
  (models.Coupon as mongoose.Model<CouponDoc>) || model("Coupon", CouponSchema);
