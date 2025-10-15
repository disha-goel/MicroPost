-- Add optional unique email to users
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "email" TEXT;
DO $$ BEGIN
  CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
EXCEPTION WHEN duplicate_table THEN NULL; END $$;

-- Create Identity table for provider+subject mapping
CREATE TABLE IF NOT EXISTS "Identity" (
  "id" TEXT NOT NULL,
  "provider" TEXT NOT NULL,
  "subject" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Identity_pkey" PRIMARY KEY ("id")
);

-- Constraints and indexes
DO $$ BEGIN
  CREATE UNIQUE INDEX "Identity_provider_subject_key" ON "Identity"("provider", "subject");
EXCEPTION WHEN duplicate_table THEN NULL; END $$;

CREATE INDEX IF NOT EXISTS "Identity_userId_idx" ON "Identity"("userId");

ALTER TABLE "Identity"
  ADD CONSTRAINT "Identity_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;
