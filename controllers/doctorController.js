const User = require("../models/User");
const Doctor = require("../models/Doctor");
const asyncHandler = require("express-async-handler");

/**
 * @desc     Get All Approval Doctors Method
 * @route    /api/Doctors
 * @method   GET
 * @access   public
 */

exports.getAllApprovalDoctors = asyncHandler(async (req, res) => {
  const normalQuery = { ...req.query };
  let { page, limit } = normalQuery;
  page = Number(page) || 1;
  limit = Number(limit) || 10;

  const skip = (page - 1) * limit;

  const DoctorsUserID = await User.find({
    role: "doctor",
    status: "approved",
  }).select("_id");
  const Doctors = await Doctor.find({ userId: { $in: DoctorsUserID } })
    .skip(skip)
    .limit(limit)
    .select("specialization yearsOfExperience bio ratePerSession -_id");

  if (!Doctors) {
    return res.status(404).json({
      success: false,
      message: "No Doctors Found",
    });
  }
  res.status(200).json({
    success: true,
    data: Doctors,
    message: "Doctors Retrieved Successfully",
  });
});

/**
 * @desc     Get All Pending Doctors Method
 * @route    /api/doctors/pending
 * @method   GET
 * @access   Private only for admins
 */
exports.getAllPendingDoctors = asyncHandler(async (req, res) => {
  const normalQuery = { ...req.query };
  let { page, limit } = normalQuery;
  page = Number(page) || 1;
  limit = Number(limit) || 10;

  const skip = (page - 1) * limit;
  const DoctorsUserID = await User.find({
    role: "doctor",
    status: "pending",
  }).select("_id");

  const Doctors = await Doctor.find({ userId: { $in: DoctorsUserID } })
    .skip(skip)
    .limit(limit);

  if (!Doctors) {
    return res.status(404).json({
      success: false,
      message: "No Doctors Found",
    });
  }

  res.status(200).json({
    success: true,
    data: Doctors,
    message: "Doctors Retrieved Successfully",
  });
});
/**
 * @desc     Get Doctor By DoctorID Method
 * @route    /api/Doctors/:id
 * @method   GET
 * @access   public
 */

exports.getDoctorByID = asyncHandler(async (req, res) => {
  // Will Send User Id in Params
  const DoctorUserId = req.params.id;
  const approvedDoctor = await User.findOne({
    _id: DoctorUserId,
    role: "doctor",
    status: "approved",
  });
  if (!approvedDoctor) {
    return res.status(404).json({
      success: false,
      message: "Doctor Not Found ",
    });
  }
  const doctor = await Doctor.findById({
    userId: DoctorUserId,
  });
  if (!doctor) {
    return res.status(404).json({
      success: false,
      message: "Doctor Not Found",
    });
  }
  return res.status(200).json({
    success: true,
    data: doctor,
    message: "Doctor Retrieved Successfully",
  });
});

module.exports = exports;
