const mongoose = require("mongoose");
const appointmentSchema = new mongoose.Schema(
  {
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
    appointmentDate: {
      type: Date,
      required: [true, "Appointment date is required"],
      validate: {
        validator: function (value) {
          return value >= new Date();
        },
        message: "Appointment date cannot be in the past",
      },
    },
    timeSlot: {
      startTime: {
        type: String,
        required: [true, "Start time is required"],
        match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Invalid time format"],
      },
      endTime: {
        type: String,
        required: [true, "End time is required"],
        match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Invalid time format"],
      },
    },
    status: {
      type: String,
      enum: {
        values: ["scheduled", "confirmed", "cancelled", "completed", "no-show"],
        message: "Invalid appointment status",
      },
      default: "scheduled",
    },
    reasonForVisit: {
      type: String,
      required: [true, "Reason for visit is required"],
      minlength: [10, "Please provide more details"],
    },
    symptoms: {
      type: String,
      default: "",
    },
    notes: {
      type: String,
      default: "",
    },
    diagnosis: {
      type: String,
      default: "",
    },
    prescription: {
      type: String,
      default: "",
    },
    followUpDate: Date,
    consultationFee: {
      type: Number,
      required: [true, "Consultation fee is required"],
      min: [0, "Fee cannot be negative"],
    },
    cancelledBy: {
      type: String,
      enum: ["patient", "doctor", "admin"],
    },
    cancellationReason: String,
    reminderSent: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for efficient queries
appointmentSchema.index({ doctorId: 1, appointmentDate: 1 });
appointmentSchema.index({ patientId: 1, appointmentDate: 1 });
appointmentSchema.index({ status: 1, appointmentDate: 1 });
appointmentSchema.index({ doctorId: 1, status: 1 });

// Prevent booking same time slot
appointmentSchema.index(
  { doctorId: 1, appointmentDate: 1, "timeSlot.startTime": 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ["scheduled", "confirmed"] },
    },
  }
);

module.exports = mongoose.model("Appointment", appointmentSchema);
