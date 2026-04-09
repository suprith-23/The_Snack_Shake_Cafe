import mongoose, { Schema, model, models } from "mongoose";

export type CustomerDoc = mongoose.InferSchemaType<typeof CustomerSchema> & {
  _id: mongoose.Types.ObjectId;
};

const CustomerSchema = new Schema(
  {
    name: { type: String, default: "" },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    phone: { type: String, default: "", trim: true },
    points: { type: Number, default: 0 },
    availableSpins: { type: Number, default: 3 },
    lifetimePointsEarned: { type: Number, default: 0 },
    history: {
      type: [
        {
          _id: false,
          kind: { type: String, enum: ["earn", "redeem"], required: true },
          points: { type: Number, required: true },
          note: { type: String, default: "" },
          orderId: { type: String, default: "" },
          createdAt: { type: Date, default: Date.now },
        },
      ],
      default: [],
    },
  },
  { timestamps: true },
);

export const CustomerModel =
  (models.Customer as mongoose.Model<CustomerDoc>) || model("Customer", CustomerSchema);
