-- Add fields for device-bound refresh sessions
ALTER TABLE "RefreshToken"
ADD COLUMN "deviceId" TEXT NOT NULL DEFAULT 'unknown-device',
ADD COLUMN "userAgent" TEXT,
ADD COLUMN "ipAddress" TEXT;

-- Enforce one active token row per user/device
CREATE UNIQUE INDEX "RefreshToken_userId_deviceId_key" ON "RefreshToken"("userId", "deviceId");

-- Add indexes for frequent queries
CREATE INDEX "RefreshToken_userId_revokedAt_idx" ON "RefreshToken"("userId", "revokedAt");
CREATE INDEX "RefreshToken_userId_createdAt_idx" ON "RefreshToken"("userId", "createdAt");
CREATE INDEX "User_role_createdAt_idx" ON "User"("role", "createdAt");