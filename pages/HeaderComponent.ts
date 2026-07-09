import { Page, Locator } from '@playwright/test';


export class HeaderComponent {
  constructor(private readonly page: Page) {}

  usernameLink(username: string): Locator {
    return this.page.locator('.nav-link', { hasText: username });
  }
}
