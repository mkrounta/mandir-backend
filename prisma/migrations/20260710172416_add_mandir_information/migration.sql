-- CreateTable
CREATE TABLE "MandirInformation" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "history" TEXT,
    "openingTime" TEXT,
    "closingTime" TEXT,
    "image" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MandirInformation_pkey" PRIMARY KEY ("id")
);
