import mongoose, { Schema, model, models } from "mongoose";

export type OrderDoc = mongoose.InferSchemaType<typeof OrderSchema> & {
  _id: mongoose.Types.ObjectId;
};

const OrderItemSchema = new Schema(
  {
    menuItemId: { type: String, required: true },
    name: { type: String, required: true },
    unitPrice: { type: Number, required: true },
    qty: { type: Number, required: true, min: 1 },
    image: { type: String, default: "" },
  },
  { _id: false },
);

const OrderSchema = new Schema(
  {
    orderType: { type: String, enum: ["dine-in", "takeaway"], required: true },
    status: {
      type: String,
      enum: ["Pending", "Preparing", "Ready", "Completed", "Cancelled"],
      default: "Pending",
    },
    items: { type: [OrderItemSchema], required: true },
    notes: { type: String, default: "" },
    customer: {
      name: { type: String, default: "" },
      email: { type: String, default: "" },
      phone: { type: String, default: "" },
      table: { type: String, default: "" },
    },
    totals: {
      subtotal: { type: Number, required: true },
      discount: { type: Number, default: 0 },
      tax: { type: Number, required: true },
      total: { type: Number, required: true },
    },
    coupon: {
      code: { type: String, default: "" },
      type: { type: String, enum: ["percent", "fixed", ""], default: "" },
      value: { type: Number, default: 0 },
    },
    prepMinutes: { type: Number, default: 0 },
    etaAt: { type: Date, default: null },
    payment: {
      method: { type: String, default: "COD" }, // Phase 2: Razorpay
      status: { type: String, enum: ["unpaid", "paid", "failed"], default: "unpaid" },
      provider: { type: String, default: "" },
      providerOrderId: { type: String, default: "" },
      providerPaymentId: { type: String, default: "" },
    },
  },
  { timestamps: true },
);

OrderSchema.index({ createdAt: -1 });
OrderSchema.index({ status: 1, createdAt: -1 });

export const OrderModel =
  (models.Order as mongoose.Model<OrderDoc>) || model("Order", OrderSchema);

