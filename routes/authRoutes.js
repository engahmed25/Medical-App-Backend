const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");

const {
  validate,
  validateFiles,
  checkEmailExists,
} = require("../middleware/validation");

const {
  doctorRegistrationSchema,
  patientRegistrationSchema,
  loginSchema,
} = require("../validators/authValidator");

const upload = require("../config/multer");

const User = require("../models/User");

// Doctor Registration
router.post(
  "/register/doctor",
  upload.memory.fields([
    { name: "phdCertificate", maxCount: 1 },
    { name: "idProof", maxCount: 1 },
    { name: "medicalLicense", maxCount: 1 },
    { name: "profilePicture", maxCount: 1 },
  ]),
  validate(doctorRegistrationSchema),
  checkEmailExists(User),
  validateFiles([
    "phdCertificate",
    "idProof",
    "medicalLicense",
    "profilePicture",
  ]),
  authController.registerDoctor
);

// Patient Registration
router.post(
  "/register/patient",
  upload.memory.single("profilePicture"),
  validate(patientRegistrationSchema),
  checkEmailExists(User),
  validateFiles(["profilePicture"]),
  authController.registerPatient
);

// Login
router.post("/login", validate(loginSchema), authController.login);

module.exports = router;
