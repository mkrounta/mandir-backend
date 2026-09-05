-- CreateTable
CREATE TABLE "YogaHomeSettings" (
    "id" SERIAL NOT NULL,
    "title" TEXT DEFAULT 'Yoga',
    "subtitle" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "YogaHomeSettings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "YogaHomeBanner" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "subtitle" TEXT,
    "description" TEXT,
    "image" TEXT,
    "buttonText" TEXT,
    "linkType" TEXT,
    "linkId" INTEGER,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "homeSettingsId" INTEGER NOT NULL,

    CONSTRAINT "YogaHomeBanner_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "YogaHomeSection" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "subtitle" TEXT,
    "sectionType" TEXT NOT NULL,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "homeSettingsId" INTEGER NOT NULL,

    CONSTRAINT "YogaHomeSection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "YogaHomeItem" (
    "id" SERIAL NOT NULL,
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
    "sectionId" INTEGER NOT NULL,

    CONSTRAINT "YogaHomeItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "YogaTeacher" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "profileImage" TEXT,
    "bio" TEXT,
    "specialization" TEXT,
    "experience" TEXT,
    "languages" JSONB,
    "location" TEXT,
    "rating" DECIMAL(3,2),
    "reviewCount" INTEGER NOT NULL DEFAULT 0,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "YogaTeacher_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "YogaClass" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "shortDescription" TEXT,
    "description" TEXT,
    "image" TEXT,
    "duration" TEXT,
    "level" TEXT,
    "location" TEXT,
    "price" DECIMAL(10,2) NOT NULL,
    "whatYouNeed" JSONB,
    "benefits" JSONB,
    "rating" DECIMAL(3,2),
    "reviewCount" INTEGER NOT NULL DEFAULT 0,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "teacherId" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "YogaClass_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "YogaClassSchedule" (
    "id" SERIAL NOT NULL,
    "yogaClassId" INTEGER NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "startTime" TEXT,
    "endTime" TEXT,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "YogaClassSchedule_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "YogaRetreat" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "shortDescription" TEXT,
    "description" TEXT,
    "image" TEXT,
    "gallery" JSONB,
    "location" TEXT,
    "destinationType" TEXT,
    "days" INTEGER,
    "nights" INTEGER,
    "price" DECIMAL(10,2) NOT NULL,
    "rating" DECIMAL(3,2),
    "reviewCount" INTEGER NOT NULL DEFAULT 0,
    "meals" JSONB,
    "sessions" JSONB,
    "meditation" JSONB,
    "activities" JSONB,
    "amenities" JSONB,
    "includes" JSONB,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "YogaRetreat_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "YogaWorkshop" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "shortDescription" TEXT,
    "description" TEXT,
    "image" TEXT,
    "date" TIMESTAMP(3),
    "startTime" TEXT,
    "endTime" TEXT,
    "duration" TEXT,
    "level" TEXT,
    "location" TEXT,
    "mode" TEXT,
    "price" DECIMAL(10,2) NOT NULL,
    "whatYouLearn" JSONB,
    "benefits" JSONB,
    "rating" DECIMAL(3,2),
    "reviewCount" INTEGER NOT NULL DEFAULT 0,
    "teacherId" INTEGER,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "YogaWorkshop_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "YogaProgram" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "shortDescription" TEXT,
    "description" TEXT,
    "image" TEXT,
    "duration" TEXT,
    "price" DECIMAL(10,2) NOT NULL,
    "rating" DECIMAL(3,2),
    "reviewCount" INTEGER NOT NULL DEFAULT 0,
    "includes" JSONB,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "YogaProgram_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "YogaHomeBanner_homeSettingsId_idx" ON "YogaHomeBanner"("homeSettingsId");

-- CreateIndex
CREATE INDEX "YogaHomeBanner_status_displayOrder_idx" ON "YogaHomeBanner"("status", "displayOrder");

-- CreateIndex
CREATE INDEX "YogaHomeSection_homeSettingsId_idx" ON "YogaHomeSection"("homeSettingsId");

-- CreateIndex
CREATE INDEX "YogaHomeSection_status_displayOrder_idx" ON "YogaHomeSection"("status", "displayOrder");

-- CreateIndex
CREATE INDEX "YogaHomeItem_sectionId_idx" ON "YogaHomeItem"("sectionId");

-- CreateIndex
CREATE INDEX "YogaHomeItem_status_displayOrder_idx" ON "YogaHomeItem"("status", "displayOrder");

-- CreateIndex
CREATE INDEX "YogaTeacher_status_displayOrder_idx" ON "YogaTeacher"("status", "displayOrder");

-- CreateIndex
CREATE INDEX "YogaTeacher_location_idx" ON "YogaTeacher"("location");

-- CreateIndex
CREATE INDEX "YogaClass_teacherId_idx" ON "YogaClass"("teacherId");

-- CreateIndex
CREATE INDEX "YogaClass_status_displayOrder_idx" ON "YogaClass"("status", "displayOrder");

-- CreateIndex
CREATE INDEX "YogaClass_level_idx" ON "YogaClass"("level");

-- CreateIndex
CREATE INDEX "YogaClass_location_idx" ON "YogaClass"("location");

-- CreateIndex
CREATE INDEX "YogaClassSchedule_yogaClassId_idx" ON "YogaClassSchedule"("yogaClassId");

-- CreateIndex
CREATE INDEX "YogaClassSchedule_date_idx" ON "YogaClassSchedule"("date");

-- CreateIndex
CREATE INDEX "YogaClassSchedule_status_date_idx" ON "YogaClassSchedule"("status", "date");

-- CreateIndex
CREATE INDEX "YogaRetreat_status_displayOrder_idx" ON "YogaRetreat"("status", "displayOrder");

-- CreateIndex
CREATE INDEX "YogaRetreat_location_idx" ON "YogaRetreat"("location");

-- CreateIndex
CREATE INDEX "YogaRetreat_destinationType_idx" ON "YogaRetreat"("destinationType");

-- CreateIndex
CREATE INDEX "YogaWorkshop_teacherId_idx" ON "YogaWorkshop"("teacherId");

-- CreateIndex
CREATE INDEX "YogaWorkshop_status_displayOrder_idx" ON "YogaWorkshop"("status", "displayOrder");

-- CreateIndex
CREATE INDEX "YogaWorkshop_date_idx" ON "YogaWorkshop"("date");

-- CreateIndex
CREATE INDEX "YogaWorkshop_location_idx" ON "YogaWorkshop"("location");

-- CreateIndex
CREATE INDEX "YogaWorkshop_mode_idx" ON "YogaWorkshop"("mode");

-- CreateIndex
CREATE INDEX "YogaProgram_status_displayOrder_idx" ON "YogaProgram"("status", "displayOrder");

-- AddForeignKey
ALTER TABLE "YogaHomeBanner" ADD CONSTRAINT "YogaHomeBanner_homeSettingsId_fkey" FOREIGN KEY ("homeSettingsId") REFERENCES "YogaHomeSettings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "YogaHomeSection" ADD CONSTRAINT "YogaHomeSection_homeSettingsId_fkey" FOREIGN KEY ("homeSettingsId") REFERENCES "YogaHomeSettings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "YogaHomeItem" ADD CONSTRAINT "YogaHomeItem_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "YogaHomeSection"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "YogaClass" ADD CONSTRAINT "YogaClass_teacherId_fkey" FOREIGN KEY ("teacherId") REFERENCES "YogaTeacher"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "YogaClassSchedule" ADD CONSTRAINT "YogaClassSchedule_yogaClassId_fkey" FOREIGN KEY ("yogaClassId") REFERENCES "YogaClass"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "YogaWorkshop" ADD CONSTRAINT "YogaWorkshop_teacherId_fkey" FOREIGN KEY ("teacherId") REFERENCES "YogaTeacher"("id") ON DELETE SET NULL ON UPDATE CASCADE;
