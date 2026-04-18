-- CreateTable
CREATE TABLE "HomeSettings" (
    "id" SERIAL NOT NULL,
    "banner" TEXT,
    "quote" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "HomeSettings_pkey" PRIMARY KEY ("id")
);
