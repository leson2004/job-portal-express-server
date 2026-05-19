const mongoose = require("mongoose");

const Schema = mongoose.Schema;

// Wallet schema - stores company wallet balance
const walletSchema = new Schema(
  {
    companyId: {
      type: Schema.Types.ObjectId,
      ref: "company",
      required: true,
      unique: true,
    },

    balance: { type: Number, default: 0 },
    totalTopUp: { type: Number, default: 0 },
    totalSpent: { type: Number, default: 0 },
  },
  {
    timestamps: true,
  },
);

const transactionSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    amount: { type: Number, required: true },
    type: { type: String, enum: ["momo", "vnpay"], required: true },
  },
  {
    timestamps: true,
  },
);

const Wallet = mongoose.model("wallet", walletSchema);
const Transaction = mongoose.model("transaction", transactionSchema);

module.exports = { Wallet, Transaction };
