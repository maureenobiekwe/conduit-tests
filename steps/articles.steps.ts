import { expect } from '@playwright/test';
import { Given, When, Then } from './fixtures';
import { sampleArticle } from '../helpers/testData';

When('the user creates an article via the API', async ({ api, world }) => {
  const article = sampleArticle();
  const res = await api.createArticle(world.user!.token, article);
  world.lastStatus = res.status();
  world.lastBody = await res.json().catch(() => ({}));
  world.article = { ...article, slug: world.lastBody?.article?.slug };
});

Then('the created article has a title and a slug', async ({ world }) => {
  expect(world.lastBody?.article?.title).toBe(world.article!.title);
  expect(world.lastBody?.article?.slug, 'expected a slug on the created article').toBeTruthy();
});

When('an unauthenticated request tries to create an article via the API', async ({ api, world }) => {
  const res = await api.createArticle(undefined, sampleArticle());
  world.lastStatus = res.status();
  world.lastBody = await res.json().catch(() => ({}));
});

When(
  'the user requests articles with limit {int} and offset {int} via the API',
  async ({ api, world }, limit: number, offset: number) => {
    const res = await api.listArticles({ limit, offset });
    world.lastStatus = res.status();
    world.lastBody = await res.json().catch(() => ({}));
  },
);

Then('no more than {int} articles are returned', async ({ world }, limit: number) => {
  expect(Array.isArray(world.lastBody?.articles), 'expected an articles array').toBeTruthy();
  expect(world.lastBody.articles.length).toBeLessThanOrEqual(limit);
});


Given('the user has created an article via the API', async ({ api, world }) => {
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
});

When('the user views their profile in the UI', async ({ loginPage, header, page, world }) => {
  await loginPage.goto();
  await loginPage.login(world.user!.email, world.user!.password);
  await expect(header.usernameLink(world.user!.username)).toBeVisible();
  await page.goto(`/profile/${world.user!.username}`);
  const loaded = await page
    .getByText(world.user!.username)
    .first()
    .waitFor({ state: 'visible', timeout: 6000 })
    .then(() => true)
    .catch(() => false);
  if (!loaded) await page.goto(`/@${world.user!.username}`);
});

Then('the article title appears in the article list', async ({ page, world }) => {
  await expect(page.getByText(world.article!.title, { exact: false }).first()).toBeVisible();
});
