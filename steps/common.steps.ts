import { expect } from '@playwright/test';
import { Given, Then } from './fixtures';
import { uniqueUser } from '../helpers/testData';

async function registerFreshUser(api: any, world: any) {
  const user = uniqueUser();
  const res = await api.register(user);
  expect(res.ok(), `registration failed with status ${res.status()}`).toBeTruthy();
  const body = await res.json();
  world.user = { ...user, token: body.user?.token };
}

Given('a registered user exists', async ({ api, world }) => {
  await registerFreshUser(api, world);
});

Given('an authenticated user', async ({ api, world }) => {
  await registerFreshUser(api, world);
  expect(world.user?.token, 'expected an auth token after registration').toBeTruthy();
});

Then('the API responds with a success status', async ({ world }) => {
  expect(
    world.lastStatus,
    `expected 2xx but got ${world.lastStatus}; body: ${JSON.stringify(world.lastBody)}`,
  ).toBeGreaterThanOrEqual(200);
  expect(world.lastStatus).toBeLessThan(300);
});

Then('the API responds with an unauthorized status', async ({ world }) => {
  expect(world.lastStatus, 'expected 401 Unauthorized').toBe(401);
});

Then('the API responds with a not found status', async ({ world }) => {
  expect(world.lastStatus, `expected 404 but got ${world.lastStatus}`).toBe(404);
});

Then('the API rejects the request with an error status', async ({ world }) => {
  expect(
    world.lastStatus,
    `expected a client error status but got ${world.lastStatus}`,
  ).toBeGreaterThanOrEqual(400);
});

Then('the response contains an error message', async ({ world }) => {
  expect(world.lastStatus, 'expected an error status').toBeGreaterThanOrEqual(400);
  expect(world.lastBody, 'expected a response body describing the error').toBeTruthy();
});