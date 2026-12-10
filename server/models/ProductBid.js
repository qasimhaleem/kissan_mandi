const mongoose = require('mongoose');

const productBidSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
      index: true,
    },
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    buyer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    buyerName: {
      type: String,
      trim: true,
      default: '',
    },
    buyerPhone: {
      type: String,
      trim: true,
      default: '',
    },
    buyerDistrict: {
      type: String,
      trim: true,
      default: '',
    },
    bidPricePerUnit: {
      type: Number,
      required: [true, 'Bid price per unit is required'],
      min: [1, 'Bid price must be at least 1 PKR'],
    },
    quantity: {
      type: Number,
      required: [true, 'Requested quantity is required'],
      min: [1, 'Quantity must be at least 1'],
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 1,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [1000, 'Notes cannot exceed 1000 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'withdrawn'],
      default: 'pending',
      index: true,
    },
    farmerNote: {
      type: String,
      trim: true,
      maxlength: [500, 'Response note cannot exceed 500 characters'],
      default: '',
    },
    respondedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

productBidSchema.index({ farmer: 1, status: 1, createdAt: -1 });
productBidSchema.index({ buyer: 1, createdAt: -1 });
productBidSchema.index({ product: 1, bidPricePerUnit: -1 });

module.exports = mongoose.model('ProductBid', productBidSchema);
