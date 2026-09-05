const express = require("express");

const {
  getPujaBookings,
  getPujaBookingById,
  updateBookingStatus,
  updatePaymentStatus,

  createPujaBooking,
  getPujaBookingSummary,
  initiatePujaPayment,
  getPujaBookingSuccess,
} = require("../controllers/pujaBooking.controller");

const router = express.Router();

// =====================================================
// APP — CREATE BOOKING
// =====================================================
router.post("/", createPujaBooking);


// =====================================================
// ADMIN / APP — GET ALL BOOKINGS
// =====================================================
router.get("/", getPujaBookings);


// =====================================================
// BOOKING SUMMARY
// =====================================================
router.get("/:id/summary", getPujaBookingSummary);


// =====================================================
// PAYMENT INITIATION
// =====================================================
router.post("/:id/payment", initiatePujaPayment);


// =====================================================
// PAYMENT / BOOKING SUCCESS
// =====================================================
router.get("/:id/success", getPujaBookingSuccess);


// =====================================================
// GET SINGLE BOOKING
// =====================================================
router.get("/:id", getPujaBookingById);


// =====================================================
// ADMIN — UPDATE BOOKING STATUS
// =====================================================
router.patch("/:id/status", updateBookingStatus);


// =====================================================
// ADMIN — UPDATE PAYMENT STATUS
// =====================================================
router.patch("/:id/payment-status", updatePaymentStatus);

module.exports = router;