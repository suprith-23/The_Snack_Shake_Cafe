import mongoose, { Schema, model, models } from "mongoose";
import type { MenuCategory } from "@/lib/constants";

export type MenuItemDoc = mongoose.InferSchemaType<typeof MenuItemSchema> & {
  _id: mongoose.Types.ObjectId;
};

const MenuItemSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 1 },
    category: { type: String, required: true },
    image: { type: String, default: "" },
    isBestSeller: { type: Boolean, default: false },
    isRecommended: { type: Boolean, default: false },
    tags: { type: [String], default: [] },
  },
  { timestamps: true },
);

MenuItemSchema.index({ category: 1, isBestSeller: -1, isRecommended: -1 });
MenuItemSchema.index({ name: "text", tags: "text" });

export type MenuItem = {
  _id: string;
  name: string;
  price: number;
  category: MenuCategory | string;
  image?: string;
  isBestSeller?: boolean;
  isRecommended?: boolean;
  tags?: string[];
};

export const MenuItemModel =
  (models.MenuItem as mongoose.Model<MenuItemDoc>) ||
  model("MenuItem", MenuItemSchema);

