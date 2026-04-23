import prisma from '../utils/prisma';

export const temporaryAdminService = {
  /**
   * Create a temporary admin account that will be deleted after first login
   */
  async createTemporaryAdmin(username: string, password: string, hashedPassword: string) {
    return await prisma.users.create({
      data: {
        username,
        email: username, // Set email field
        name: username.split('@')[0], // Use email prefix as default name
        password: hashedPassword,
        role: 'admin',
        isActive: 'yes',
        isTemporaryAdmin: true,
        userId: 0, // Placeholder, can be updated later
        childs: '',
        verificationCode: '',
      },
    });
  },

  /**
   * Mark temporary admin as having logged in
   */
  async markFirstLogin(userId: number) {
    return await prisma.users.update({
      where: { id: userId },
      data: { firstLoginAt: new Date() },
    });
  },

  /**
   * Delete temporary admin account
   */
  async deleteTemporaryAdmin(userId: number) {
    // Delete related records first
    await prisma.userFeatureAccess.deleteMany({
      where: { userId },
    });

    // Delete the user
    return await prisma.users.delete({
      where: { id: userId },
    });
  },

  /**
   * Check if user is a temporary admin
   */
  async isTemporaryAdmin(userId: number): Promise<boolean> {
    const user = await prisma.users.findUnique({
      where: { id: userId },
      select: { isTemporaryAdmin: true },
    });
    return user?.isTemporaryAdmin || false;
  },

  /**
   * Check if temporary admin has already logged in
   */
  async hasLoggedInBefore(userId: number): Promise<boolean> {
    const user = await prisma.users.findUnique({
      where: { id: userId },
      select: { firstLoginAt: true },
    });
    return user?.firstLoginAt !== null;
  },
};
