const mongoose = require("mongoose");

const timeSlotSchema = new mongoose.Schema(
  {
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: [true, "Doctor ID is required"],
    },
    dayOfWeek: {
      type: String,
      enum: {
        values: [
          "monday",
          "tuesday",
          "wednesday",
          "thursday",
          "friday",
          "saturday",
          "sunday",
        ],
        message: "Invalid day of week",
      },
      required: [true, "Day of week is required"],
    },
    startTime: {
      type: String, // Format: "09:00"
      required: [true, "Start time is required"],
      match: [
        /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/,
        "Start time must be in HH:MM format",
      ],
    },
    endTime: {
      type: String, // Format: "17:00"
      required: [true, "End time is required"],
      match: [
        /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/,
        "End time must be in HH:MM format",
      ],
    },
    slotDuration: {
      type: Number, // Duration in minutes (e.g., 30)
      default: 30,
      min: [15, "Slot duration must be at least 15 minutes"],
      max: [240, "Slot duration cannot exceed 4 hours"],
    },
    maxAppointmentsPerSlot: {
      type: Number,
      default: 1,
      min: [1, "At least 1 appointment per slot required"],
      max: [10, "Cannot exceed 10 appointments per slot"],
    },
  },
  {
    timestamps: true,
  }
);

// Validate that endTime is after startTime
timeSlotSchema.pre("save", function (next) {
  const start = this.startTime.split(":").map(Number);
  const end = this.endTime.split(":").map(Number);
  const startMinutes = start[0] * 60 + start[1];
  const endMinutes = end[0] * 60 + end[1];

  if (endMinutes <= startMinutes) {
    next(new Error("End time must be after start time"));
  } else {
    next();
  }
});

module.exports = mongoose.model("TimeSlot", timeSlotSchema);
