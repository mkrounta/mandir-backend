/*
  Warnings:

  - You are about to drop the column `pdf` on the `ContentItem` table. All the data in the column will be lost.
  - You are about to drop the column `videoUrl` on the `ContentItem` table. All the data in the column will be lost.
  - You are about to drop the column `banner` on the `HomeSettings` table. All the data in the column will be lost.
  - You are about to drop the column `quote` on the `HomeSettings` table. All the data in the column will be lost.
  - You are about to drop the `MandirInformation` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "ContentItem" DROP CONSTRAINT "ContentItem_categoryId_fkey";

-- DropForeignKey
ALTER TABLE "ContentItem" DROP CONSTRAINT "ContentItem_subcategoryId_fkey";

-- DropForeignKey
ALTER TABLE "Subcategory" DROP CONSTRAINT "Subcategory_categoryId_fkey";

-- AlterTable
ALTER TABLE "AartiBhajan" ADD COLUMN     "displayOrder" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "Category" ADD COLUMN     "displayOrder" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "ContentItem" DROP COLUMN "pdf",
DROP COLUMN "videoUrl",
ADD COLUMN     "displayOrder" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "shortDescription" TEXT;

-- AlterTable
ALTER TABLE "HomeSettings" DROP COLUMN "banner",
DROP COLUMN "quote",
ADD COLUMN     "greeting" TEXT;

-- AlterTable
ALTER TABLE "Subcategory" ADD COLUMN     "displayOrder" INTEGER NOT NULL DEFAULT 0;

-- DropTable
DROP TABLE "MandirInformation";

-- CreateTable
CREATE TABLE "HomeSection" (
    "id" SERIAL NOT NULL,
    "homeSettingsId" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "subtitle" TEXT,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "HomeSection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HomeItem" (
    "id" SERIAL NOT NULL,
    "homeSectionId" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "subtitle" TEXT,
    "description" TEXT,
    "image" TEXT,
    "icon" TEXT,
    "linkType" TEXT,
    "linkId" INTEGER,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "HomeItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TempleCategory" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "image" TEXT,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TempleCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Temple" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "history" TEXT,
    "image" TEXT,
    "address" TEXT,
    "city" TEXT,
    "state" TEXT,
    "country" TEXT,
    "latitude" DECIMAL(10,7),
    "longitude" DECIMAL(10,7),
    "contactNumber" TEXT,
    "rating" DECIMAL(3,2),
    "reviewCount" INTEGER NOT NULL DEFAULT 0,
    "isPopular" BOOLEAN NOT NULL DEFAULT false,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "categoryId" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Temple_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TempleTiming" (
    "id" SERIAL NOT NULL,
    "templeId" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "startTime" TEXT,
    "endTime" TEXT,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TempleTiming_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "HomeSection_homeSettingsId_idx" ON "HomeSection"("homeSettingsId");

-- CreateIndex
CREATE INDEX "HomeSection_status_displayOrder_idx" ON "HomeSection"("status", "displayOrder");

-- CreateIndex
CREATE INDEX "HomeItem_homeSectionId_idx" ON "HomeItem"("homeSectionId");

-- CreateIndex
CREATE INDEX "HomeItem_status_displayOrder_idx" ON "HomeItem"("status", "displayOrder");

-- CreateIndex
CREATE INDEX "TempleCategory_status_displayOrder_idx" ON "TempleCategory"("status", "displayOrder");

-- CreateIndex
CREATE INDEX "Temple_categoryId_idx" ON "Temple"("categoryId");

-- CreateIndex
CREATE INDEX "Temple_status_displayOrder_idx" ON "Temple"("status", "displayOrder");

-- CreateIndex
CREATE INDEX "Temple_isPopular_idx" ON "Temple"("isPopular");

-- CreateIndex
CREATE INDEX "Temple_city_idx" ON "Temple"("city");

-- CreateIndex
CREATE INDEX "Temple_state_idx" ON "Temple"("state");

-- CreateIndex
CREATE INDEX "TempleTiming_templeId_idx" ON "TempleTiming"("templeId");

-- CreateIndex
CREATE INDEX "TempleTiming_status_displayOrder_idx" ON "TempleTiming"("status", "displayOrder");

-- CreateIndex
CREATE INDEX "Category_status_displayOrder_idx" ON "Category"("status", "displayOrder");

-- CreateIndex
CREATE INDEX "ContentItem_categoryId_idx" ON "ContentItem"("categoryId");

-- CreateIndex
CREATE INDEX "ContentItem_subcategoryId_idx" ON "ContentItem"("subcategoryId");

-- CreateIndex
CREATE INDEX "ContentItem_status_displayOrder_idx" ON "ContentItem"("status", "displayOrder");

-- CreateIndex
CREATE INDEX "Subcategory_categoryId_idx" ON "Subcategory"("categoryId");

-- CreateIndex
CREATE INDEX "Subcategory_status_displayOrder_idx" ON "Subcategory"("status", "displayOrder");

-- AddForeignKey
ALTER TABLE "HomeSection" ADD CONSTRAINT "HomeSection_homeSettingsId_fkey" FOREIGN KEY ("homeSettingsId") REFERENCES "HomeSettings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HomeItem" ADD CONSTRAINT "HomeItem_homeSectionId_fkey" FOREIGN KEY ("homeSectionId") REFERENCES "HomeSection"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Temple" ADD CONSTRAINT "Temple_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "TempleCategory"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TempleTiming" ADD CONSTRAINT "TempleTiming_templeId_fkey" FOREIGN KEY ("templeId") REFERENCES "Temple"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Subcategory" ADD CONSTRAINT "Subcategory_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ContentItem" ADD CONSTRAINT "ContentItem_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ContentItem" ADD CONSTRAINT "ContentItem_subcategoryId_fkey" FOREIGN KEY ("subcategoryId") REFERENCES "Subcategory"("id") ON DELETE CASCADE ON UPDATE CASCADE;
