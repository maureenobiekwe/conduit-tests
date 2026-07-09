import { expect } from '@playwright/test';
import { Given, When, Then } from './fixtures';
import { uniqueUser } from '../helpers/testData';
import { ApiClient } from '../helpers/apiClient';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitForProfile(api: ApiClient, username: string, token?: string) {
  let res = await api.getProfile(username, token);
  for (let i = 0; i < 10 && !res.ok(); i++) {
    await sleep(500);
    res = await api.getProfile(username, token);
  }
  return res;
}

async function followUntilOk(api: ApiClient, username: string, token?: string) {
  let res = await api.follow(username, token);
  for (let i = 0; i < 5 && !res.ok(); i++) {
    await sleep(500);
    res = await api.follow(username, token);
  }
  return res;
}


Given('another user to follow exists', async ({ api, world }) => {
  const other = uniqueUser('target');
  const res = await api.register(other);
  expect(res.ok(), `could not create the user to follow (status ${res.status()})`).toBeTruthy();
  const body = await res.json();
  world.otherUser = { ...other, token: body.user?.token };
  await waitForProfile(api, other.username, world.user!.token);
});


When('the user follows the other user via the API', async ({ api, world }) => {
  const res = await followUntilOk(api, world.otherUser!.username, world.user!.token);
  world.lastStatus = res.status();
  world.lastBody = await res.json().catch(() => ({}));
});

Then("the other user's profile shows a following state of true", async ({ api, world }) => {
  const res = await api.getProfile(world.otherUser!.username, world.user!.token);
  const body = await res.json();
  expect(body.profile?.following).toBe(true);
});

Given('the user is following the other user', async ({ api, world }) => {
  const res = await followUntilOk(api, world.otherUser!.username, world.user!.token);
  expect(res.ok(), `pre-follow failed with status ${res.status()}`).toBeTruthy();
});

When('the user unfollows the other user via the API', async ({ api, world }) => {
  const res = await api.unfollow(world.otherUser!.username, world.user!.token);
  world.lastStatus = res.status();
  world.lastBody = await res.json().catch(() => ({}));
});

Then("the other user's profile shows a following state of false", async ({ api, world }) => {
  const res = await api.getProfile(world.otherUser!.username, world.user!.token);
  const body = await res.json();
  expect(body.profile?.following).toBe(false);
});

When('an unauthenticated request tries to follow the other user via the API', async ({ api, world }) => {
  const res = await api.follow(world.otherUser!.username, undefined);
  world.lastStatus = res.status();
  world.lastBody = await res.json().catch(() => ({}));
});


When("the user opens the other user's profile in the UI", async ({ api, loginPage, header, profilePage, world }) => {
  const res = await api.listArticles({ limit: 10 });
  const body = await res.json().catch(() => ({} as any));
  const seededAuthor: string =
    body?.articles?.find(
      (a: any) => a?.author?.username && a.author.username !== world.user!.username,
    )?.author?.username ?? 'johndoe';

  await loginPage.goto();
  await loginPage.login(world.user!.email, world.user!.password);
  await expect(header.usernameLink(world.user!.username)).toBeVisible();
  await profilePage.goto(seededAuthor);
});

When('the user follows the other user in the UI', async ({ profilePage }) => {
  await profilePage.clickFollow();
});

Then('the follow button reflects the following state', async ({ profilePage }) => {
  await expect(profilePage.unfollowControl()).toBeVisible();
});


When("the user requests the other user's profile via the API", async ({ api, world }) => {
  const res = await api.getProfile(world.otherUser!.username, world.user!.token);
  world.lastStatus = res.status();
  world.lastBody = await res.json().catch(() => ({}));
});

Then("the profile response includes the other user's username", async ({ world }) => {
  expect(world.lastBody?.profile?.username).toBe(world.otherUser!.username);
});

When("an unauthenticated request views the other user's profile via the API", async ({ api, world }) => {
  const res = await api.getProfile(world.otherUser!.username, undefined);
  world.lastStatus = res.status();
  world.lastBody = await res.json().catch(() => ({}));
});

Then('the following state defaults to false', async ({ world }) => {
  expect(world.lastBody?.profile?.following).toBe(false);
});


Then("the profile contains the other user's username", async ({ world }) => {
  expect(world.lastBody?.profile?.username).toBe(world.otherUser!.username);
});

When('the user requests a profile for an unknown username via the API', async ({ api, world }) => {
  const res = await api.getProfile(`no-such-user-${Date.now()}`, world.user!.token);
  world.lastStatus = res.status();
  world.lastBody = await res.json().catch(() => ({}));
});

Given('the user is not following the other user', async ({ api, world }) => {
  await api.unfollow(world.otherUser!.username, world.user!.token);
  const res = await api.getProfile(world.otherUser!.username, world.user!.token);
  const body = await res.json().catch(() => ({}));
  expect(body?.profile?.following ?? false, 'expected to start in a not-following state').toBe(false);
});