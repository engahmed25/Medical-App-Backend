const mongoose = require("mongoose");
const paymentSchema = new mongoose.Schema(
  {
    appointmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Appointment",
      required: [true, "Appointment ID is required"],
    },
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: [true, "Patient ID is required"],
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: [true, "Doctor ID is required"],
    },
    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: [0, "Amount cannot be negative"],
    },
    currency: {
      type: String,
      default: "EGP",
      enum: ["EGP", "USD", "EUR"],
    },
    paymentMethod: {
      type: String,
      enum: {
        values: ["cash", "card", "online"],
        message: "Invalid payment method",
      },
      required: [true, "Payment method is required"],
    },
    status: {
      type: String,
      enum: {
        values: ["pending", "completed", "failed", "refunded"],
        message: "Invalid payment status",
      },
      default: "pending",
    },
    transactionId: {
      type: String,
      unique: true,
      sparse: true,
    },
    paymentDetails: {
      cardLastFour: String,
      paymentGateway: String,
      gatewayResponse: String,
    },
    paidAt: Date,
    refundedAt: Date,
    refundReason: String,
  },
  {
    timestamps: true,
  }
);

// Indexes
paymentSchema.index({ patientId: 1, status: 1 });
paymentSchema.index({ doctorId: 1, status: 1, createdAt: -1 });
paymentSchema.index({ appointmentId: 1 });
paymentSchema.index({ transactionId: 1 });

// Generate transaction ID before saving
paymentSchema.pre("save", function (next) {
  if (!this.transactionId && this.paymentMethod !== "cash") {
    this.transactionId = `TXN-${Date.now()}-${Math.random()
      .toString(36)
      .substr(2, 9)
      .toUpperCase()}`;
  }
  next();
});

module.exports = mongoose.model("Payment", paymentSchema);

