import { expect } from '@playwright/test';
import { When, Then } from './fixtures';


When('the user logs in with valid credentials via the API', async ({ api, world }) => {
  const response = await api.login(world.user!.email, world.user!.password);
  world.lastStatus = response.status();
  world.lastBody = await response.json().catch(() => ({}));
  if (world.lastBody?.user?.token) world.user!.token = world.lastBody.user.token;
});

When('the user logs in with an incorrect password via the API', async ({ api, world }) => {
  const response = await api.login(world.user!.email, 'wrong-password-000');
  world.lastStatus = response.status();
  world.lastBody = await response.json().catch(() => ({}));
});

When(
  'the user attempts to log in with email {string} and password {string} via the API',
  async ({ api, world }, email: string, password: string) => {
    const response = await api.login(email, password);
    world.lastStatus = response.status();
    world.lastBody = await response.json().catch(() => ({}));
  },
);

Then('the response contains a user token', async ({ world }) => {
  expect(world.lastBody?.user?.token, 'expected a token in the login response').toBeTruthy();
});

Then('the API rejects the login with an error status', async ({ world }) => {
  expect(world.lastStatus, 'expected a client error status').toBeGreaterThanOrEqual(400);
});


When('the user logs in with valid credentials through the UI', async ({ loginPage, world }) => {
  await loginPage.goto();
  await loginPage.login(world.user!.email, world.user!.password);
});

Then("the header displays the user's username", async ({ header, world }) => {
  await expect(header.usernameLink(world.user!.username)).toBeVisible();
});

When('the user logs in with an incorrect password through the UI', async ({ loginPage, world }) => {
  await loginPage.goto();
  await loginPage.login(world.user!.email, 'wrong-password-000');
});

Then('an error message is displayed', async ({ loginPage }) => {
  await expect(loginPage.errorMessage()).toBeVisible();
});
