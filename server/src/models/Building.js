import mongoose from 'mongoose';

const buildingSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 150, unique: true },
  alternativeName: { type: String, trim: true, maxlength: 150, default: '' },
  institution: { type: String, trim: true, maxlength: 150, default: '' },
  description: { type: String, trim: true, maxlength: 2000, default: '' },
  address: { type: String, trim: true, maxlength: 500, default: '' },
  numberOfFloors: { type: Number, required: true, min: 0, validate: Number.isSafeInteger },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
}, { timestamps: true });

export const Building = mongoose.model('Building', buildingSchema);
