const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// =========================
// GET ALL PUJA BOOKINGS
// =========================
const getPujaBookings = async (req, res) => {
  try {
    const bookings = await prisma.pujaBooking.findMany({
      orderBy: {
        createdAt: "desc",
      },
      include: {
        puja: {
          select: {
            id: true,
            title: true,
            image: true,
            location: true,
            duration: true,
            price: true,
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
      },
    });

    res.json({
      success: true,
      message: "Puja bookings fetched successfully",
      data: bookings,
    });
  } catch (error) {
    console.error("Get Puja Bookings Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch puja bookings",
    });
  }
};

// =========================
// GET SINGLE PUJA BOOKING
// =========================
const getPujaBookingById = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    const booking = await prisma.pujaBooking.findUnique({
      where: {
        id,
      },
      include: {
        puja: {
          select: {
            id: true,
            title: true,
            image: true,
            location: true,
            duration: true,
            price: true,
            benefits: true,
            includes: true,
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            image: true,
          },
        },
      },
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Puja booking not found",
      });
    }

    res.json({
      success: true,
      message: "Puja booking fetched successfully",
      data: booking,
    });
  } catch (error) {
    console.error("Get Puja Booking Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch puja booking",
    });
  }
};

// =========================
// UPDATE BOOKING STATUS
// =========================
const updateBookingStatus = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { bookingStatus } = req.body;

    if (!Number.isInteger(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    const allowedStatuses = [
      "pending",
      "confirmed",
      "completed",
      "cancelled",
    ];

    if (!allowedStatuses.includes(bookingStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking status",
        allowedStatuses,
      });
    }

    const existingBooking = await prisma.pujaBooking.findUnique({
      where: {
        id,
      },
    });

    if (!existingBooking) {
      return res.status(404).json({
        success: false,
        message: "Puja booking not found",
      });
    }

    const booking = await prisma.pujaBooking.update({
      where: {
        id,
      },
      data: {
        bookingStatus,
      },
      include: {
        puja: {
          select: {
            id: true,
            title: true,
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    res.json({
      success: true,
      message: "Booking status updated successfully",
      data: booking,
    });
  } catch (error) {
    console.error("Update Booking Status Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update booking status",
    });
  }
};

// =========================
// UPDATE PAYMENT STATUS
// =========================
const updatePaymentStatus = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { paymentStatus } = req.body;

    if (!Number.isInteger(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    const allowedStatuses = [
      "pending",
      "paid",
      "failed",
      "refunded",
    ];

    if (!allowedStatuses.includes(paymentStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment status",
        allowedStatuses,
      });
    }

    const existingBooking = await prisma.pujaBooking.findUnique({
      where: {
        id,
      },
    });

    if (!existingBooking) {
      return res.status(404).json({
        success: false,
        message: "Puja booking not found",
      });
    }

    const booking = await prisma.pujaBooking.update({
      where: {
        id,
      },
      data: {
        paymentStatus,
      },
      include: {
        puja: {
          select: {
            id: true,
            title: true,
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    res.json({
      success: true,
      message: "Payment status updated successfully",
      data: booking,
    });
  } catch (error) {
    console.error("Update Payment Status Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update payment status",
    });
  }
};

// =====================================================
// CREATE PUJA BOOKING
// =====================================================
const createPujaBooking = async (req, res) => {
  try {
    const {
      pujaId,
      userId,
      bookingDate,
      participants = 1,
      paymentMethod,
    } = req.body;

    // -------------------------
    // Validation
    // -------------------------
    if (!pujaId || !userId || !bookingDate) {
      return res.status(400).json({
        success: false,
        message: "pujaId, userId and bookingDate are required",
      });
    }

    const parsedPujaId = Number(pujaId);
    const parsedUserId = Number(userId);
    const parsedParticipants = Number(participants);

    if (!Number.isInteger(parsedPujaId) || parsedPujaId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid pujaId",
      });
    }

    if (!Number.isInteger(parsedUserId) || parsedUserId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid userId",
      });
    }

    if (
      !Number.isInteger(parsedParticipants) ||
      parsedParticipants < 1
    ) {
      return res.status(400).json({
        success: false,
        message: "Participants must be at least 1",
      });
    }

    const parsedDate = new Date(bookingDate);

    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking date",
      });
    }

    // -------------------------
    // Check Puja
    // -------------------------
    const puja = await prisma.puja.findUnique({
      where: {
        id: parsedPujaId,
      },
    });

    if (!puja) {
      return res.status(404).json({
        success: false,
        message: "Puja not found",
      });
    }

    if (!puja.status) {
      return res.status(400).json({
        success: false,
        message: "This puja is currently unavailable for booking",
      });
    }

    // -------------------------
    // Check User
    // -------------------------
    const user = await prisma.user.findUnique({
      where: {
        id: parsedUserId,
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (!user.status) {
      return res.status(400).json({
        success: false,
        message: "User account is inactive",
      });
    }

    // -------------------------
    // Prevent accidental duplicate
    // booking for same user,
    // same puja and same date
    // -------------------------
    const startOfDay = new Date(parsedDate);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(parsedDate);
    endOfDay.setHours(23, 59, 59, 999);

    const existingBooking = await prisma.pujaBooking.findFirst({
      where: {
        pujaId: parsedPujaId,
        userId: parsedUserId,
        bookingDate: {
          gte: startOfDay,
          lte: endOfDay,
        },
        bookingStatus: {
          in: ["pending", "confirmed"],
        },
      },
    });

    if (existingBooking) {
      return res.status(409).json({
        success: false,
        message: "You already have a booking for this puja on this date",
        data: {
          bookingId: existingBooking.bookingId,
          bookingStatus: existingBooking.bookingStatus,
          paymentStatus: existingBooking.paymentStatus,
        },
      });
    }

    // -------------------------
    // Calculate amount
    // -------------------------
    const unitPrice = Number(puja.price);

    const totalAmount = unitPrice * parsedParticipants;

    // -------------------------
    // Generate unique booking ID
    // -------------------------
    const bookingId =
      "SKTR" +
      Date.now().toString() +
      Math.floor(1000 + Math.random() * 9000);

    // -------------------------
    // Create booking
    // -------------------------
    const booking = await prisma.pujaBooking.create({
      data: {
        bookingId,
        pujaId: parsedPujaId,
        userId: parsedUserId,
        bookingDate: parsedDate,
        participants: parsedParticipants,
        amount: unitPrice,
        totalAmount,
        paymentMethod: paymentMethod || null,
        paymentStatus: "pending",
        bookingStatus: "pending",
      },

      include: {
        puja: {
          select: {
            id: true,
            title: true,
            image: true,
            location: true,
            duration: true,
            price: true,
          },
        },

        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
      },
    });

    return res.status(201).json({
      success: true,
      message: "Puja booking created successfully",
      data: booking,
    });
  } catch (error) {
    console.error("Create Puja Booking Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create puja booking",
    });
  }
};


// =====================================================
// GET BOOKING SUMMARY
// =====================================================
const getPujaBookingSummary = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    const booking = await prisma.pujaBooking.findUnique({
      where: {
        id,
      },

      include: {
        puja: {
          select: {
            id: true,
            title: true,
            image: true,
            location: true,
            duration: true,
            price: true,
          },
        },

        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
      },
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Puja booking not found",
      });
    }

    return res.json({
      success: true,
      message: "Booking summary fetched successfully",

      data: {
        bookingId: booking.bookingId,

        puja: booking.puja,

        bookingDate: booking.bookingDate,

        participants: booking.participants,

        amount: booking.amount,

        totalAmount: booking.totalAmount,

        paymentMethod: booking.paymentMethod,

        paymentStatus: booking.paymentStatus,

        bookingStatus: booking.bookingStatus,

        user: booking.user,
      },
    });
  } catch (error) {
    console.error("Get Booking Summary Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch booking summary",
    });
  }
};


// =====================================================
// PAYMENT INTEGRATION POINT
// =====================================================
const initiatePujaPayment = async (req, res) => {
  try {
    const id = Number(req.params.id);

    const { paymentMethod } = req.body;

    if (!Number.isInteger(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    if (!paymentMethod) {
      return res.status(400).json({
        success: false,
        message: "paymentMethod is required",
      });
    }

    const booking = await prisma.pujaBooking.findUnique({
      where: {
        id,
      },

      include: {
        puja: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Puja booking not found",
      });
    }

    if (booking.paymentStatus === "paid") {
      return res.status(400).json({
        success: false,
        message: "Payment has already been completed",
      });
    }

    if (booking.bookingStatus === "cancelled") {
      return res.status(400).json({
        success: false,
        message: "Cancelled booking cannot be paid",
      });
    }

    // Save selected payment method.
    // Actual gateway order/payment creation
    // will be connected here.
    const updatedBooking = await prisma.pujaBooking.update({
      where: {
        id,
      },

      data: {
        paymentMethod,
      },
    });

    return res.json({
      success: true,
      message: "Payment initiated successfully",

      data: {
        bookingId: updatedBooking.bookingId,
        bookingDatabaseId: updatedBooking.id,
        amount: updatedBooking.totalAmount,
        paymentMethod: updatedBooking.paymentMethod,

        // Payment gateway integration point
        paymentStatus: updatedBooking.paymentStatus,

        // Later this will contain gateway order/session information.
        paymentGateway: null,
      },
    });
  } catch (error) {
    console.error("Initiate Puja Payment Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to initiate payment",
    });
  }
};


// =====================================================
// PAYMENT SUCCESS RESPONSE
// =====================================================
const getPujaBookingSuccess = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    const booking = await prisma.pujaBooking.findUnique({
      where: {
        id,
      },

      include: {
        puja: {
          select: {
            id: true,
            title: true,
            image: true,
            location: true,
          },
        },

        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
      },
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Puja booking not found",
      });
    }

    return res.json({
      success: true,
      message: "Booking details fetched successfully",

      data: {
        bookingId: booking.bookingId,

        title: "Booking Confirmed!",

        description: "Your booking is successful.",

        puja: booking.puja,

        bookingDate: booking.bookingDate,

        participants: booking.participants,

        totalAmount: booking.totalAmount,

        paymentMethod: booking.paymentMethod,

        paymentStatus: booking.paymentStatus,

        bookingStatus: booking.bookingStatus,

        user: booking.user,
      },
    });
  } catch (error) {
    console.error("Get Booking Success Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch booking details",
    });
  }
};


module.exports = {
  getPujaBookings,
  getPujaBookingById,
  updateBookingStatus,
  updatePaymentStatus,
  createPujaBooking,
  getPujaBookingSummary,
  initiatePujaPayment,
  getPujaBookingSuccess,
};