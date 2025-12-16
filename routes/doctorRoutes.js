const express = require("express");
const router = express.Router();

const { verifyTokenAndAdmin } = require("../Middleware/VerifyToken");

const doctorController = require("../controllers/doctorController");

// Get All Approval Doctors
router.get("/", doctorController.getAllApprovalDoctors);

// Get All Pending Doctors - Admin Only
router.get(
  "/pending",
  verifyTokenAndAdmin,
  doctorController.getAllPendingDoctors
);

// Get Doctor By DoctorID
router.get("/:id", doctorController.getDoctorByID);

module.exports = router;
