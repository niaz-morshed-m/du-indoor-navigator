import mongoose from 'mongoose';

const dimensionsSchema = new mongoose.Schema({
  width: { type: Number, required: true, min: Number.MIN_VALUE },
  height: { type: Number, required: true, min: Number.MIN_VALUE },
}, { _id: false });

const floorSchema = new mongoose.Schema({
  buildingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Building', required: true },
  name: { type: String, required: true, trim: true, maxlength: 150 },
  number: { type: Number, required: true, validate: Number.isSafeInteger },
  dimensions: { type: dimensionsSchema, default: null },
  description: { type: String, trim: true, maxlength: 2000, default: '' },
}, { timestamps: true });

floorSchema.index({ buildingId: 1, number: 1 }, { unique: true });

export const Floor = mongoose.model('Floor', floorSchema);
