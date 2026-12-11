-- AlterTable
ALTER TABLE "UserJobStatus" ADD COLUMN     "notified" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "UserProfile" ADD COLUMN     "email" TEXT,
ADD COLUMN     "notifications_enabled" BOOLEAN NOT NULL DEFAULT true;

-- CreateTable
CREATE TABLE "DigestRun" (
    "id" TEXT NOT NULL,