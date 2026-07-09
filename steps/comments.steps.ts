import { expect } from '@playwright/test';
import { Given, When, Then } from './fixtures';
import { sampleArticle } from '../helpers/testData';
import { ApiClient } from '../helpers/apiClient';

const COMMENT_BODY = 'This is a solid write-up, thanks for sharing.';
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function waitForArticle(api: ApiClient, slug: string) {
  let res = await api.getArticle(slug);
  for (let i = 0; i < 8 && res.status() !== 200; i++) {
    await sleep(750);
    res = await api.getArticle(slug);
  }
  return res;
}


Given('an article to comment on exists', async ({ api, world }) => {
  const article = sampleArticle();
  let res = await api.createArticle(world.user!.token, article);
  if (res.status() === 401) {
    const login = await api.login(world.user!.email, world.user!.password);
    const loginBody = await login.json().catch(() => ({} as any));
    if (loginBody?.user?.token) world.user!.token = loginBody.user.token;
    res = await api.createArticle(world.user!.token, article);
  }
  expect(res.ok(), `article creation failed with status ${res.status()}`).toBeTruthy();
  const body = await res.json();
  world.article = { ...article, slug: body.article?.slug };
  await waitForArticle(api, world.article.slug!);
});


When('the user adds a comment to the article via the API', async ({ api, world }) => {
  const res = await api.addComment(world.article!.slug!, world.user!.token, COMMENT_BODY);
  world.lastStatus = res.status();
  world.lastBody = await res.json().catch(() => ({}));
  if (world.lastBody?.comment?.id !== undefined) world.commentId = world.lastBody.comment.id;
});

Then('the created comment contains the submitted body', async ({ world }) => {
  expect(world.lastBody?.comment?.body).toBe(COMMENT_BODY);
});


Given('the user has added a comment to the article', async ({ api, world }) => {
  const res = await api.addComment(world.article!.slug!, world.user!.token, COMMENT_BODY);
  expect(res.ok(), `adding the comment failed with status ${res.status()}`).toBeTruthy();
  const body = await res.json();
  world.commentId = body?.comment?.id;
});

When("the user requests the article's comments via the API", async ({ api, world }) => {
  const res = await api.getComments(world.article!.slug!);
  world.lastStatus = res.status();
  world.lastBody = await res.json().catch(() => ({}));
});

Then('the submitted comment appears in the list', async ({ world }) => {
  const comments = world.lastBody?.comments ?? [];
  const found = comments.some((c: any) => c.id === world.commentId);
  expect(found, 'expected the submitted comment to be present in the list').toBeTruthy();
});


When('the user deletes that comment via the API', async ({ api, world }) => {
  const res = await api.deleteComment(world.article!.slug!, world.commentId!, world.user!.token);
  world.lastStatus = res.status();
  world.lastBody = await res.json().catch(() => ({}));
});

Then("the comment no longer appears in the article's comments", async ({ api, world }) => {
  const res = await api.getComments(world.article!.slug!);
  const body = await res.json().catch(() => ({} as any));
  const comments = body?.comments ?? [];
  const stillThere = comments.some((c: any) => c.id === world.commentId);
  expect(stillThere, 'expected the deleted comment to be gone').toBeFalsy();
});


When('an unauthenticated request tries to comment on the article via the API', async ({ api, world }) => {
  const res = await api.addComment(world.article!.slug!, undefined, COMMENT_BODY);
  world.lastStatus = res.status();
  world.lastBody = await res.json().catch(() => ({}));
});

Then("the article's comment list remains unchanged", async ({ api, world }) => {
  const res = await api.getComments(world.article!.slug!);
  const body = await res.json().catch(() => ({} as any));
  const comments = body?.comments ?? [];
  expect(comments.length, 'expected no comments after a rejected unauthenticated attempt').toBe(0);
});