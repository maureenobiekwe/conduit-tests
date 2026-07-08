import { Page, Locator } from '@playwright/test';

export class HomePage {
  constructor(private readonly page: Page) {}

  async goto(): Promise<void> {
    await this.page.goto('/');
  }

  async openGlobalFeed(): Promise<void> {
    await this.page.getByRole('link', { name: /global feed/i }).click();
  }

  articleByTitle(title: string): Locator {
    return this.page.locator('.article-preview', { hasText: title });
  }
}
