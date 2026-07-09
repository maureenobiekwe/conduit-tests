import { expect } from '@playwright/test';
import { Given, When, Then } from './fixtures';


When('the user logs in with valid credentials via the API', async ({ api, world }) => {
  const res = await api.login(world.user!.email, world.user!.password);
  world.lastStatus = res.status();
  world.lastBody = await res.json().catch(() => ({}));
  if (world.lastBody?.user?.token) world.user!.token = world.lastBody.user.token;
});

When('the user logs in with an incorrect password via the API', async ({ api, world }) => {
  const res = await api.login(world.user!.email, 'wrong-password-000');
  world.lastStatus = res.status();
  world.lastBody = await res.json().catch(() => ({}));
});

When(
  'the user attempts to log in with email {string} and password {string} via the API',
  async ({ api, world }, email: string, password: string) => {
    const res = await api.login(email, password);
    world.lastStatus = res.status();
    world.lastBody = await res.json().catch(() => ({}));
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


When('the user requests their current user record via the API', async ({ api, world }) => {
  const res = await api.getCurrentUser(world.user!.token);
  world.lastStatus = res.status();
  world.lastBody = await res.json().catch(() => ({}));
});

Then("the response contains the user's own email", async ({ world }) => {
  expect(world.lastBody?.user?.email).toBe(world.user!.email);
});

When('an unauthenticated request fetches the current user via the API', async ({ api, world }) => {
  const res = await api.getCurrentUser(undefined);
  world.lastStatus = res.status();
  world.lastBody = await res.json().catch(() => ({}));
});


When('the user updates their bio via the API', async ({ api, world }) => {
  const newBio = `Updated bio ${Date.now()}`;
  const res = await api.updateUser(world.user!.token, { bio: newBio });
  world.lastStatus = res.status();
  world.lastBody = await res.json().catch(() => ({}));
  (world as any).expectedBio = newBio;
});

Then("the response reflects the updated bio", async ({ world }) => {
  expect(world.lastBody?.user?.bio).toBe((world as any).expectedBio);
});


Given('the email is already registered', async ({ world }) => {
  expect(world.user?.email).toBeTruthy();
});

When('a new registration is attempted with that same email via the API', async ({ api, world }) => {
  const res = await api.register({
    username: `dupe_${Date.now()}`,
    email: world.user!.email,
    password: 'Password123!',
  });
  world.lastStatus = res.status();
  world.lastBody = await res.json().catch(() => ({}));
});

Then('the API rejects the registration with an error status', async ({ world }) => {
  expect(world.lastStatus, 'expected a client error status').toBeGreaterThanOrEqual(400);
});

When(
  'a registration is attempted with the malformed email {string} via the API',
  async ({ api, world }, email: string) => {
    const res = await api.register({
      username: `bademail_${Date.now()}`,
      email,
      password: 'Password123!',
    });
    world.lastStatus = res.status();
    world.lastBody = await res.json().catch(() => ({}));
  },
);

Then('no user token is returned', async ({ world }) => {
  expect(world.lastBody?.user?.token).toBeFalsy();
});

Given('the user is authenticated', async ({ world }) => {
  expect(world.user?.token, 'expected the background to have authenticated the user').toBeTruthy();
});

When('the user requests the current account via the API', async ({ api, world }) => {
  const res = await api.getCurrentUser(world.user!.token);
  world.lastStatus = res.status();
  world.lastBody = await res.json().catch(() => ({}));
});

Then('the returned account email matches the registered user', async ({ world }) => {
  expect(world.lastBody?.user?.email).toBe(world.user!.email);
});

When('an unauthenticated request asks for the current account via the API', async ({ api, world }) => {
  const res = await api.getCurrentUser(undefined);
  world.lastStatus = res.status();
  world.lastBody = await res.json().catch(() => ({}));
});

When('the user updates the account bio via the API', async ({ api, world }) => {
  const newBio = `Updated via automation ${Date.now()}`;
  const res = await api.updateUser(world.user!.token, { bio: newBio });
  world.lastStatus = res.status();
  world.lastBody = await res.json().catch(() => ({}));
  (world as any).expectedBio = newBio;
});

Then('the returned account reflects the new bio', async ({ world }) => {
  expect(world.lastBody?.user?.bio).toBe((world as any).expectedBio);
});

When('the user registers again with the same email via the API', async ({ api, world }) => {
  const res = await api.register({
    username: `dupe_${Date.now()}`,
    email: world.user!.email,
    password: 'Password123!',
  });
  world.lastStatus = res.status();
  world.lastBody = await res.json().catch(() => ({}));
});

Then('the API does not reject the duplicate email', async ({ world }) => {
  expect(
    world.lastStatus,
    `FINDING: expected a 4xx for a duplicate email, but the API returned ${world.lastStatus} (accepted it)`,
  ).toBeLessThan(400);
});

Then('the API responds with a validation error', async ({ world }) => {
  expect(world.lastStatus, `expected a 4xx validation status but got ${world.lastStatus}`).toBeGreaterThanOrEqual(400);
  expect(world.lastStatus).toBeLessThan(500);
});

When(
  'the user registers with username {string}, email {string} and password {string} via the API',
  async ({ api, world }, username: string, email: string, password: string) => {
    const res = await api.register({ username, email, password });
    world.lastStatus = res.status();
    world.lastBody = await res.json().catch(() => ({}));
  },
);


When('the user registers with a valid-format email at a non-existent domain via the API', async ({ api, world }) => {
  const stamp = Date.now();
  const fakeDomainUser = {
    username: `fakedomain_${stamp}`,
    email: `qa_${stamp}@thisdomaindoesnotexist${stamp}.invalid`,
    password: 'Password123!',
  };
  const res = await api.register(fakeDomainUser);
  world.lastStatus = res.status();
  world.lastBody = await res.json().catch(() => ({}));
  (world as any).fakeDomainUser = fakeDomainUser;
});

Then('the new account can immediately sign in', async ({ api, world }) => {
  const u = (world as any).fakeDomainUser;
  const res = await api.login(u.email, u.password);
  const body = await res.json().catch(() => ({}));
  expect(body?.user?.token, 'expected the fake-domain account to be able to log in').toBeTruthy();
});