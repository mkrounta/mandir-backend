-- CreateTable
CREATE TABLE "Puja" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "shortDescription" TEXT,
    "description" TEXT,
    "image" TEXT,
    "duration" TEXT,
    "location" TEXT,
    "price" DECIMAL(10,2) NOT NULL,
    "benefits" JSONB,
    "includes" JSONB,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Puja_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PujaBooking" (
    "id" SERIAL NOT NULL,
    "bookingId" TEXT NOT NULL,
    "pujaId" INTEGER NOT NULL,
    "userId" INTEGER NOT NULL,
    "bookingDate" TIMESTAMP(3) NOT NULL,
    "participants" INTEGER NOT NULL DEFAULT 1,
    "amount" DECIMAL(10,2) NOT NULL,
    "totalAmount" DECIMAL(10,2) NOT NULL,
    "paymentMethod" TEXT,
    "paymentStatus" TEXT NOT NULL DEFAULT 'pending',
    "bookingStatus" TEXT NOT NULL DEFAULT 'pending',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PujaBooking_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Puja_status_displayOrder_idx" ON "Puja"("status", "displayOrder");

-- CreateIndex
CREATE UNIQUE INDEX "PujaBooking_bookingId_key" ON "PujaBooking"("bookingId");

-- CreateIndex
CREATE INDEX "PujaBooking_pujaId_idx" ON "PujaBooking"("pujaId");

-- CreateIndex
CREATE INDEX "PujaBooking_userId_idx" ON "PujaBooking"("userId");

-- CreateIndex
CREATE INDEX "PujaBooking_bookingDate_idx" ON "PujaBooking"("bookingDate");

-- CreateIndex
CREATE INDEX "PujaBooking_paymentStatus_idx" ON "PujaBooking"("paymentStatus");

-- CreateIndex
CREATE INDEX "PujaBooking_bookingStatus_idx" ON "PujaBooking"("bookingStatus");

-- AddForeignKey
ALTER TABLE "PujaBooking" ADD CONSTRAINT "PujaBooking_pujaId_fkey" FOREIGN KEY ("pujaId") REFERENCES "Puja"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PujaBooking" ADD CONSTRAINT "PujaBooking_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
