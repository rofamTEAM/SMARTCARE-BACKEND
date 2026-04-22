import jwt from 'jsonwebtoken';

// Validate required environment variables
const validateEnv = (): void => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET environment variable is required');
  }
  if (!process.env.JWT_REFRESH_SECRET) {
    throw new Error('JWT_REFRESH_SECRET environment variable is required');
  }
};

validateEnv();

export const generateTokens = (userId: string, role: string) => {
  // Access token: short-lived (15 minutes)
  const accessToken = jwt.sign(
    { userId, role },
    process.env.JWT_SECRET!,
    { 
      expiresIn: '15m',
      algorithm: 'HS512' as const,
      issuer: 'smartcare-auth',
      audience: 'smartcare-api'
    }
  );

  // Refresh token: long-lived (7 days)
  const refreshToken = jwt.sign(
    { userId, role },
    process.env.JWT_REFRESH_SECRET!,
    { 
      expiresIn: '7d',
      algorithm: 'HS512' as const,
      issuer: 'smartcare-auth',
      audience: 'smartcare-api'
    }
  );

  return { accessToken, refreshToken };
};

export const verifyRefreshToken = (token: string) => {
  return jwt.verify(token, process.env.JWT_REFRESH_SECRET!, {
    algorithms: ['HS512'],
    issuer: 'smartcare-auth',
    audience: 'smartcare-api'
  }) as {
    userId: string;
    role: string;
  };
};