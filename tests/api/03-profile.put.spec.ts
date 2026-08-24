import { test, expect } from '@playwright/test';
import { AuthApi } from '../../src/api/authApi';
import { UserProfileApi } from '../../src/api/userProfileApi';
import { type UserResponse, type UserUpdateProfile } from '../../src/types/api';

/**
 * TASK 3 — PUT /api/user/{id}
 * Див. README → Завдання 3.
 *
 * beforeEach: логін → зберегти accessToken і userId.
 * Після тесту обов'язково відновіть попередній телефон.
 */

const credentials = {
  email: process.env.USER_EMAIL ?? 'user@example.com',
  password: process.env.USER_PASSWORD ?? 'default_password',
};

function profileWithPhone(user: UserResponse, phone: string): UserUpdateProfile {
  return {
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    phone,
    roleName: user.roleName,
    urlLogo: user.urlLogo,
    status: user.status,
  };
}

test.describe('PUT /api/user/{id}', () => {
  let accessToken = '';
  let userId = 0;

  test.beforeEach(async ({ request }) => {
    const authApi = new AuthApi(request);
    const login = await authApi.signIn(credentials);
    accessToken = login.accessToken;
    userId = login.id;
  });

  test('should update phone via PUT and verify via GET', async ({ request }) => {
    const userProfileApi = new UserProfileApi(request);
    const original = await userProfileApi.getById(accessToken, userId);
    const originalPhone = original.phone ?? '';
    const newPhone = `+38067${Date.now().toString().slice(-7)}`;

    try {
      const newPhoneNumber = await userProfileApi.updateUserProfile(
        accessToken,
        userId,
        profileWithPhone(original, newPhone),
      );

      expect(newPhoneNumber).toBe(newPhone);

      const updated = await userProfileApi.getById(accessToken, userId);
      expect(updated.phone).toBe(newPhoneNumber);
    } finally {
      await userProfileApi.updateUserProfile(
        accessToken,
        userId,
        profileWithPhone(original, originalPhone),
      );
    }
  });
});
