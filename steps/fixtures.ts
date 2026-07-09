import { test as base, createBdd } from 'playwright-bdd';
import { APIResponse } from '@playwright/test';
import { ApiClient } from '../helpers/apiClient';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { HeaderComponent } from '../pages/HeaderComponent';
import { HomePage } from '../pages/HomePage';
import { ProfilePage } from '../pages/ProfilePage';

export interface TestUser {
  username: string;
  email: string;
  password: string;
  token?: string;
}

export interface World {
  user?: TestUser;
  otherUser?: TestUser;
  article?: { title: string; description: string; body: string; tagList: string[]; slug?: string };
  commentId?: string | number;
  lastResponse?: APIResponse;
  lastStatus?: number;
  lastBody?: any;
}

interface Fixtures {
  api: ApiClient;
  world: World;
  loginPage: LoginPage;
  registerPage: RegisterPage;
  header: HeaderComponent;
  homePage: HomePage;
  profilePage: ProfilePage;
}

export const test = base.extend<Fixtures>({
  api: async ({ request }, use) => {
    await use(new ApiClient(request));
  },
  world: async ({}, use) => {
    await use({});
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  registerPage: async ({ page }, use) => {
    await use(new RegisterPage(page));
  },
  header: async ({ page }, use) => {
    await use(new HeaderComponent(page));
  },
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  profilePage: async ({ page }, use) => {
    await use(new ProfilePage(page));
  },
});

export const { Given, When, Then } = createBdd(test);