const crypto = require('crypto');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const prisma = require('../config/prisma');
const config = require('../config/env');
const AppError = require('../utils/app-error');
const { toUserDto } = require('../utils/user-dto');

function makeTokenHash(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function makeAccessToken(user) {
  return jwt.sign(
    {
      email: user.email,
      role: user.role,
    },
    config.jwtSecret,
    {
      subject: user.id,
      expiresIn: config.jwtExpiresIn,
    }
  );
}

function makeRefreshToken() {
  return crypto.randomBytes(48).toString('hex');
}

function refreshExpiryDate() {
  const days = config.refreshTokenExpiresInDays;
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
}

async function enforceDeviceSessionLimit(tx, userId) {
  const activeSessions = await tx.refreshToken.findMany({
    where: {
      userId,
      revokedAt: null,
      expiresAt: { gt: new Date() },
    },
    orderBy: { createdAt: 'asc' },
    select: { id: true },
  });

  const overflow = activeSessions.length - config.refreshMaxActiveDevices;
  if (overflow > 0) {
    const toRevoke = activeSessions.slice(0, overflow).map((session) => session.id);
    await tx.refreshToken.updateMany({
      where: { id: { in: toRevoke } },
      data: { revokedAt: new Date() },
    });
  }
}

async function register({ name, email, password }) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new AppError('Email already registered', 409, 'EMAIL_ALREADY_EXISTS');
  }

  const passwordHash = await bcrypt.hash(password, config.bcryptSaltRounds);

  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
    },
  });

  return toUserDto(user);
}

async function login({ email, password, deviceId, userAgent, ipAddress }) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new AppError('Invalid credentials', 401, 'INVALID_CREDENTIALS');
  }

  const validPassword = await bcrypt.compare(password, user.passwordHash);
  if (!validPassword) {
    throw new AppError('Invalid credentials', 401, 'INVALID_CREDENTIALS');
  }

  const accessToken = makeAccessToken(user);
  const refreshToken = makeRefreshToken();
  const tokenHash = makeTokenHash(refreshToken);

  await prisma.$transaction(async (tx) => {
    const existingSession = await tx.refreshToken.findUnique({
      where: {
        userId_deviceId: {
          userId: user.id,
          deviceId,
        },
      },
    });

    if (existingSession) {
      await tx.refreshToken.update({
        where: { id: existingSession.id },
        data: {
          tokenHash,
          userAgent,
          ipAddress,
          revokedAt: null,
          expiresAt: refreshExpiryDate(),
          createdAt: new Date(),
        },
      });
    } else {
      await tx.refreshToken.create({
        data: {
          tokenHash,
          userId: user.id,
          deviceId,
          userAgent,
          ipAddress,
          expiresAt: refreshExpiryDate(),
        },
      });
    }

    await enforceDeviceSessionLimit(tx, user.id);
  });

  return {
    accessToken,
    refreshToken,
    user: toUserDto(user),
  };
}

async function refresh({ refreshToken, deviceId, userAgent, ipAddress }) {
  const tokenHash = makeTokenHash(refreshToken);

  const tokenPair = await prisma.$transaction(async (tx) => {
    const savedToken = await tx.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!savedToken || savedToken.revokedAt || savedToken.expiresAt < new Date()) {
      throw new AppError('Invalid refresh token', 401, 'REFRESH_TOKEN_INVALID');
    }

    if (savedToken.deviceId !== deviceId) {
      throw new AppError('Refresh token does not belong to this device', 401, 'DEVICE_MISMATCH');
    }

    await tx.refreshToken.update({
      where: { id: savedToken.id },
      data: { revokedAt: new Date() },
    });

    const newRefreshToken = makeRefreshToken();
    const newTokenHash = makeTokenHash(newRefreshToken);

    await tx.refreshToken.upsert({
      where: {
        userId_deviceId: {
          userId: savedToken.user.id,
          deviceId,
        },
      },
      update: {
        tokenHash: newTokenHash,
        userAgent,
        ipAddress,
        revokedAt: null,
        expiresAt: refreshExpiryDate(),
        createdAt: new Date(),
      },
      create: {
        userId: savedToken.user.id,
        deviceId,
        tokenHash: newTokenHash,
        userAgent,
        ipAddress,
        expiresAt: refreshExpiryDate(),
      },
    });

    await enforceDeviceSessionLimit(tx, savedToken.user.id);

    return {
      accessToken: makeAccessToken(savedToken.user),
      refreshToken: newRefreshToken,
    };
  });

  return tokenPair;
}

async function revokeAllSessions(userId) {
  const result = await prisma.refreshToken.updateMany({
    where: {
      userId,
      revokedAt: null,
    },
    data: {
      revokedAt: new Date(),
    },
  });

  return {
    revokedSessions: result.count,
  };
}

async function me(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  }

  return toUserDto(user);
}

module.exports = {
  register,
  login,
  refresh,
  revokeAllSessions,
  me,
};
