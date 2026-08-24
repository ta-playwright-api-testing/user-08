import { test, expect, type Page } from '@playwright/test';
import { AuthApi } from '../../src/api/authApi';
import { UserProfileApi } from '../../src/api/userProfileApi';
import { ProfilePage } from '../../src/pages/profilePage';
import { type UserResponse, type UserUpdateProfile } from '../../src/types/api';

/**
 * TASK 4 — гібрид API + UI
 * Див. README → Завдання 4.
 *
 * API ходить на BASE_URL. UI — на UI_BASE_URL.
 * У проєкті api-ui baseURL = UI, тому для API — окремий APIRequestContext.
 */

const credentials = {
  email: process.env.USER_EMAIL ?? 'user@example.com',
  password: process.env.USER_PASSWORD ?? 'default_password',
};

const apiBaseURL = process.env.BASE_URL ?? 'http://localhost:8080';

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

function normalizePhone(phone: string): string {
  return phone.replace(/\s/g, '');
}

async function ensureCabinetOpen(
  page: Page,
  profilePage: ProfilePage,
  userId: number,
): Promise<void> {
  const loginModal = page.locator('.ant-modal').filter({ hasText: 'Вхід' });
  const cabinet = page.locator('.menu-title').getByText('Особистий кабінет');
  await Promise.race([
    cabinet.waitFor({ state: 'visible', timeout: 30_000 }),
    loginModal.waitFor({ state: 'visible', timeout: 30_000 }),
  ]);

  if (!(await loginModal.isVisible())) {
    return;
  }

  await loginModal.getByPlaceholder(/емейл|email/i).fill(credentials.email);
  await loginModal.getByPlaceholder(/пароль/i).fill(credentials.password);
  await loginModal.locator('.login-button').click();
  await loginModal.waitFor({ state: 'hidden', timeout: 20_000 });
  await profilePage.open(userId);
}

test.describe('API + UI: update phone and verify in browser', () => {
  test('should show API-updated phone on the profile page', async ({ playwright, page }) => {
    test.setTimeout(90_000);
    const apiRequest = await playwright.request.newContext({
      baseURL: apiBaseURL,
      extraHTTPHeaders: { Accept: 'application/json' },
    });

    const authApi = new AuthApi(apiRequest);
    const userProfileApi = new UserProfileApi(apiRequest);
    const profilePage = new ProfilePage(page);

    const login = await authApi.signIn(credentials);
    const original = await userProfileApi.getById(login.accessToken, login.id);
    const originalPhone = original.phone ?? '';
    const newPhone = `+38067${Date.now().toString().slice(-7)}`;

    try {
      const newPhoneNumber = await userProfileApi.updateUserProfile(
        login.accessToken,
        login.id,
        profileWithPhone(original, newPhone),
      );

      await page.addInitScript(
        ({ accessToken, refreshToken, id, roleName }) => {
          localStorage.setItem('accessToken', accessToken);
          localStorage.setItem('refreshToken', refreshToken);
          localStorage.setItem('id', String(id));
          localStorage.setItem('role', roleName);
        },
        {
          accessToken: login.accessToken,
          refreshToken: login.refreshToken,
          id: login.id,
          roleName: login.roleName,
        },
      );

      await profilePage.open(login.id);
      await ensureCabinetOpen(page, profilePage, login.id);
      await profilePage.openProfileTab();
      const phoneFromUi = await profilePage.getPhoneValue();
      expect(normalizePhone(phoneFromUi)).toBe(normalizePhone(newPhoneNumber));
    } finally {
      await userProfileApi.updateUserProfile(
        login.accessToken,
        login.id,
        profileWithPhone(original, originalPhone),
      );
      await apiRequest.dispose();
    }
  });
});
