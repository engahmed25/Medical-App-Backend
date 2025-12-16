const fs = require("fs");
const path = require("path");
const User = require("../models/User");
const Doctor = require("../models/Doctor");
const Patient = require("../models/Patient");
const Admin = require("../models/Admin");

// Helper to persist an in-memory uploaded file to disk
const persistFileFromBuffer = async (file, targetFolder) => {
  if (!file) return null;

  // if multer already saved the file to disk, return path
  if (file.path) return file.path;

  const uploadRoot = path.join("uploads", targetFolder);
  if (!fs.existsSync(uploadRoot)) fs.mkdirSync(uploadRoot, { recursive: true });

  const ext = path.extname(file.originalname) || "";
  const filename = `${file.fieldname}-${Date.now()}-${Math.round(
    Math.random() * 1e9
  )}${ext}`;
  const fullPath = path.join(uploadRoot, filename);

  await fs.promises.writeFile(fullPath, file.buffer);
  return fullPath.replace(/\\/g, "/");
};

// Helper function to send token response
const sendTokenResponse = async (
  user,
  statusCode,
  res,
  message = "Success"
) => {
  try {
    const token = user.generateAuthToken();

    let profile = null;
    if (user.role === "doctor") {
      profile = await Doctor.findOne({ userId: user._id });
    } else if (user.role === "patient") {
      profile = await Patient.findOne({ userId: user._id }).populate(
        "assignedDoctors",
        "firstName lastName specialization"
      );
    } else if (user.role === "admin") {
      console.log(user._id);
      profile = await Admin.findOne({ userId: user._id });
    }

    await user.save({ validateBeforeSave: false });
    console.log("user:", user);
    console.log("profile:", profile);
    res.status(statusCode).json({
      success: true,
      message,
      data: {
        token,
        user: {
          id: user._id,
          email: user.email,
          role: user.role,
          status: user.status,
          profilePicture: user.profilePicture,
        },
        profile: {
          id: profile._id,
          fullName: profile.fullName,
        },
      },
    });
  } catch (error) {
    throw error;
  }
};

// @desc    Register Doctor
// @route   POST /api/auth/register/doctor
// @access  Public
exports.registerDoctor = async (req, res) => {
  let savedFiles = null;
  try {
    const data = req.validatedData || req.body;

    const {
      email,
      password,
      firstName,
      lastName,
      phoneNumber,
      gender,
      yearsOfExperience,
      specialization,
      clinicAddress,
      bio,
      ratePerSession,
    } = data;

    // // Parse clinicAddress if string
    // const parsedClinicAddress =
    //   typeof clinicAddress === "string"
    //     ? JSON.parse(clinicAddress)
    //     : clinicAddress;

    // Check required files
    if (
      !req.files ||
      !req.files.phdCertificate ||
      !req.files.idProof ||
      !req.files.medicalLicense ||
      !req.files.profilePicture
    ) {
      return res.status(400).json({
        success: false,
        message:
          "phdCertificate, medicalLicense, idProof and profilePicture are required",
      });
    }

    // Persist uploaded files from memory to disk (only after validation passed)
    savedFiles = {};
    // profilePicture is required for doctors
    savedFiles.profilePicture = await persistFileFromBuffer(
      req.files.profilePicture[0],
      "profilePicture"
    );
    savedFiles.phdCertificate = await persistFileFromBuffer(
      req.files.phdCertificate[0],
      "PHDCertificate"
    );
    savedFiles.medicalLicense = await persistFileFromBuffer(
      req.files.medicalLicense[0],
      "medicalLicense"
    );
    savedFiles.idProof = await persistFileFromBuffer(
      req.files.idProof[0],
      "IDProof"
    );

    // Create User
    const user = await User.create({
      email,
      password,
      role: "doctor",
      status: "pending",
      profilePicture: savedFiles.profilePicture || null,
    });

    // Create Doctor profile
    const doctor = await Doctor.create({
      userId: user._id,
      firstName,
      lastName,
      phoneNumber,
      gender,
      yearsOfExperience: Number(yearsOfExperience),
      specialization,
      clinicAddress: clinicAddress,
      medicalLicense: savedFiles.medicalLicense,
      phdCertificate: savedFiles.phdCertificate,
      idProof: savedFiles.idProof,
      bio,
      ratePerSession: ratePerSession ? Number(ratePerSession) : 0,
    });

    res.status(201).json({
      success: true,
      message: "Doctor registration successful. Waiting for admin approval.",
      data: {
        userId: user._id,
        doctorId: doctor._id,
        email: user.email,
        status: user.status,
        firstName: doctor.firstName,
        lastName: doctor.lastName,
      },
    });
  } catch (error) {
    console.error("Doctor registration error:", error);
    // cleanup any files we persisted before the error
    try {
      if (savedFiles) {
        for (const key of Object.keys(savedFiles)) {
          const p = savedFiles[key];
          if (p && fs.existsSync(p)) fs.unlinkSync(p);
        }
      }
    } catch (cleanupErr) {
      console.error(
        "Error cleaning up files after failed registration:",
        cleanupErr
      );
    }
    res.status(500).json({
      success: false,
      message: "Registration failed",
      error: error.message,
    });
  }
};

// @desc    Register Patient
// @route   POST /api/auth/register/patient
// @access  Public
exports.registerPatient = async (req, res) => {
  let savedProfile = null;
  try {
    const data = req.validatedData || req.body;

    const {
      email,
      password,
      firstName,
      lastName,
      age,
      gender,
      emergencyPhoneNumber,
      reasonForVisit,
      drugAllergies,
      medicalHistory,
      operations,
      currentMedications,
      smokingStatus,
    } = data;

    // Parse nested objects if strings
    // const parsedMedicalHistory =
    //   typeof medicalHistory === "string"
    //     ? JSON.parse(medicalHistory)
    //     : medicalHistory || {};

    // const parsedOperations =
    //   typeof operations === "string"
    //     ? JSON.parse(operations)
    //     : operations || [];

    // Profile picture is required for patients
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "profilePicture is required",
      });
    }
    savedProfile = await persistFileFromBuffer(req.file, "profilePicture");

    // Create User
    const user = await User.create({
      email,
      password,
      role: "patient",
      status: "approved",
      profilePicture: savedProfile || null,
    });

    // Create Patient profile
    const patient = await Patient.create({
      userId: user._id,
      firstName,
      lastName,
      age: Number(age),
      gender,
      emergencyPhoneNumber,
      reasonForVisit,
      drugAllergies: drugAllergies || "",
      medicalHistory: medicalHistory,
      operations: operations,
      currentMedications,
      smokingStatus,
    });
    await sendTokenResponse(user, 200, res, "Register Patient successful");
  } catch (error) {
    console.error("Patient registration error:", error);
    // cleanup profile if persisted
    try {
      if (savedProfile && fs.existsSync(savedProfile))
        fs.unlinkSync(savedProfile);
    } catch (cleanupErr) {
      console.error(
        "Error cleaning up patient profile after failed registration:",
        cleanupErr
      );
    }
    res.status(500).json({
      success: false,
      message: "Registration failed",
      error: error.message,
    });
  }
};

// @desc    Login
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  try {
    const { email, password } = req.validatedData || req.body;

    const user = await User.findOne({ email: email.toLowerCase() }).select(
      "+password"
    );

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isPasswordMatch = await user.comparePassword(password);
    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Check account status
    if (user.status === "pending") {
      return res.status(403).json({
        success: false,
        message: "Your account is pending approval.",
        status: "pending",
      });
    }

    // if (user.status === "rejected") {
    //   return res.status(403).json({
    //     success: false,
    //     message: "Your account has been rejected.",
    //     status: "rejected",
    //   });
    // }

    // if (user.status === "suspended") {
    //   return res.status(403).json({
    //     success: false,
    //     message: "Your account has been suspended.",
    //     status: "suspended",
    //   });
    // }

    // if (!user.isActive) {
    //   return res.status(403).json({
    //     success: false,
    //     message: "Your account has been deactivated.",
    //   });
    // }

    await sendTokenResponse(user, 200, res, "Login successful");
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      success: false,
      message: "Login failed",
      error: error.message,
    });
  }
};

module.exports = exports;
