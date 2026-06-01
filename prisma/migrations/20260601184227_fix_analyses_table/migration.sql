/*
  Warnings:

  - Added the required column `resumeUrl` to the `Analyses` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Analyses" ADD COLUMN     "resumeUrl" TEXT NOT NULL;
