-- CreateEnum
CREATE TYPE "CleanlinessPreference" AS ENUM ('VERY_TIDY', 'MODERATELY_TIDY', 'RELAXED', 'FLEXIBLE');

-- CreateEnum
CREATE TYPE "SleepSchedule" AS ENUM ('EARLY_BIRD', 'NIGHT_OWL', 'FLEXIBLE');

-- CreateEnum
CREATE TYPE "SocialPreference" AS ENUM ('QUIET', 'MODERATELY_SOCIAL', 'VERY_SOCIAL', 'FLEXIBLE');

-- CreateEnum
CREATE TYPE "GuestPreference" AS ENUM ('RARELY', 'SOMETIMES', 'FREQUENTLY', 'FLEXIBLE');

-- CreateEnum
CREATE TYPE "RoommateInterestStatus" AS ENUM ('PENDING', 'ACCEPTED', 'DECLINED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "RoommateSearchStatus" AS ENUM ('LOOKING', 'FOUND_ROOMMATE', 'NOT_LOOKING');

-- AlterEnum
ALTER TYPE "NotificationType" ADD VALUE 'ROOMMATE_INTEREST';

-- CreateTable
CREATE TABLE "RoommateInterest" (
    "id" SERIAL NOT NULL,
    "status" "RoommateInterestStatus" NOT NULL DEFAULT 'PENDING',
    "message" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "senderId" INTEGER NOT NULL,
    "receiverId" INTEGER NOT NULL,

    CONSTRAINT "RoommateInterest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RoommateMatch" (
    "id" SERIAL NOT NULL,
    "userOneId" INTEGER NOT NULL,
    "userTwoId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RoommateMatch_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RoommateProfile" (
    "id" SERIAL NOT NULL,
    "bio" TEXT,
    "province" TEXT NOT NULL,
    "town" TEXT NOT NULL,
    "budgetMin" DECIMAL(10,2) NOT NULL,
    "budgetMax" DECIMAL(10,2) NOT NULL,
    "preferredPropertyTypes" "PropertyType"[],
    "cleanliness" "CleanlinessPreference" NOT NULL,
    "sleepSchedule" "SleepSchedule" NOT NULL,
    "socialPreference" "SocialPreference" NOT NULL,
    "guestPreference" "GuestPreference" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "searchStatus" "RoommateSearchStatus" NOT NULL DEFAULT 'LOOKING',
    "userId" INTEGER NOT NULL,

    CONSTRAINT "RoommateProfile_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "RoommateInterest_receiverId_status_idx" ON "RoommateInterest"("receiverId", "status");

-- CreateIndex
CREATE INDEX "RoommateInterest_senderId_status_idx" ON "RoommateInterest"("senderId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "RoommateInterest_senderId_receiverId_key" ON "RoommateInterest"("senderId", "receiverId");

-- CreateIndex
CREATE INDEX "RoommateMatch_userOneId_idx" ON "RoommateMatch"("userOneId");

-- CreateIndex
CREATE INDEX "RoommateMatch_userTwoId_idx" ON "RoommateMatch"("userTwoId");

-- CreateIndex
CREATE UNIQUE INDEX "RoommateMatch_userOneId_userTwoId_key" ON "RoommateMatch"("userOneId", "userTwoId");

-- CreateIndex
CREATE UNIQUE INDEX "RoommateProfile_userId_key" ON "RoommateProfile"("userId");

-- CreateIndex
CREATE INDEX "RoommateProfile_province_town_idx" ON "RoommateProfile"("province", "town");

-- AddForeignKey
ALTER TABLE "RoommateInterest" ADD CONSTRAINT "RoommateInterest_senderId_fkey" FOREIGN KEY ("senderId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RoommateInterest" ADD CONSTRAINT "RoommateInterest_receiverId_fkey" FOREIGN KEY ("receiverId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RoommateMatch" ADD CONSTRAINT "RoommateMatch_userOneId_fkey" FOREIGN KEY ("userOneId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RoommateMatch" ADD CONSTRAINT "RoommateMatch_userTwoId_fkey" FOREIGN KEY ("userTwoId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RoommateProfile" ADD CONSTRAINT "RoommateProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
