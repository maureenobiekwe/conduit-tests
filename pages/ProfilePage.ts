import { Page, Locator } from '@playwright/test';

export class ProfilePage {
  constructor(private readonly page: Page) {}

  async goto(username: string): Promise<void> {
    await this.page.goto(`/profile/${username}`, { waitUntil: 'domcontentloaded' });
    await this.page
      .getByText(username)
      .first()
      .waitFor({ state: 'visible', timeout: 15000 })
      .catch(() => {});
  }

  followControl(): Locator {
    return this.page.locator('button, a').filter({ hasText: /^\s*follow\b/i }).first();
  }

  unfollowControl(): Locator {
    return this.page.locator('button, a').filter({ hasText: /unfollow/i }).first();
  }

  async clickFollow(): Promise<void> {
    const control = this.followControl();
    await control.waitFor({ state: 'visible', timeout: 15000 });
    await control.scrollIntoViewIfNeeded();
    await control.click();
  }
}