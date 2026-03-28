-- CreateEnum
CREATE TYPE "ProjectType" AS ENUM ('WebApp', 'Dashboard', 'LandingPage', 'Ecommerce', 'CMS', 'Mobile', 'API', 'Other');

-- AlterTable
ALTER TABLE "Project" ADD COLUMN     "icon" TEXT,
ADD COLUMN     "type" "ProjectType" NOT NULL DEFAULT 'WebApp';

-- CreateIndex
CREATE INDEX "Project_userId_idx" ON "Project"("userId");

-- CreateIndex
CREATE INDEX "Project_type_idx" ON "Project"("type");
