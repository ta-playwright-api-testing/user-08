import { type Page } from '@playwright/test';
import { uiUrl } from '../api/config';

/**
 * Мінімальний POM для гібридного тесту (завдання 4).
 * Кабінет: /user/{id}. Картка з телефоном: /user/{id}/page
 * (прямий goto на /page дає 404 Tomcat, тому вкладку відкриваємо кліком у сайдбарі).
 */
export class ProfilePage {
  constructor(private readonly page: Page) {}

  async open(userId: number): Promise<void> {
    await this.page.goto(uiUrl(`/user/${userId}`));
  }

  async openProfileTab(): Promise<void> {
    await this.page.locator('.menu-title').getByText('Особистий кабінет').waitFor({
      state: 'visible',
    });
    await this.page.locator('.sider-profile').getByRole('link', { name: 'Профіль' }).click();
    await this.page.locator('.content-title').getByText('Мій профіль').waitFor({
      state: 'visible',
    });
  }

  async getPhoneValue(): Promise<string> {
    const phone = this.page.locator('.user-phone-data');
    await phone.waitFor({ state: 'visible' });
    return ((await phone.textContent()) ?? '').trim();
  }
}
