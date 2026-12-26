const mongoose = require("mongoose");

const bookSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  olKey: { type: String, required: true },
  title: { type: String, required: true },
  author: String,
  year: Number,
  coverId: Number,
  status: { type: String, enum: ["want", "reading", "read"], default: "want" },
  rating: { type: Number, min: 0, max: 5, default: 0 },
  notes: { type: String, default: "", maxlength: 2000 }
}, { timestamps: true });

// One user cannot add the same book twice
bookSchema.index({ userId: 1, olKey: 1 }, { unique: true });

module.exports = mongoose.model("Book", bookSchema);
