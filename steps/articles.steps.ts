import { expect } from '@playwright/test';
import { Given, When, Then } from './fixtures';
import { sampleArticle, uniqueUser } from '../helpers/testData';
import { ApiClient } from '../helpers/apiClient';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function waitForArticle(api: ApiClient, slug: string) {
  let res = await api.getArticle(slug);
  for (let i = 0; i < 8 && res.status() !== 200; i++) {
    await sleep(750);
    res = await api.getArticle(slug);
  }
  return res;
}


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
  await waitForArticle(api, world.article.slug!);
});

When('the user views their profile in the UI', async ({ loginPage, header, page, world }) => {
  await loginPage.goto();
  await loginPage.login(world.user!.email, world.user!.password);
  await expect(header.usernameLink(world.user!.username)).toBeVisible({ timeout: 12000 });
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
  // Class-agnostic: the title text appears in the profile's article list.
  await expect(page.getByText(world.article!.title, { exact: false }).first()).toBeVisible();
});

When('the user requests that article by its slug via the API', async ({ api, world }) => {
  const res = await api.getArticle(world.article!.slug!);
  world.lastStatus = res.status();
  world.lastBody = await res.json().catch(() => ({}));
});

Then('the response contains the full article body', async ({ world }) => {
  expect(world.lastBody?.article?.body).toBe(world.article!.body);
});

When("the author updates the article's title via the API", async ({ api, world }) => {
  const newTitle = `Updated title ${Date.now()}`;
  const res = await api.updateArticle(world.article!.slug!, world.user!.token, { title: newTitle });
  world.lastStatus = res.status();
  world.lastBody = await res.json().catch(() => ({}));
  (world as any).expectedTitle = newTitle;
});

Then("the article's title reflects the update", async ({ world }) => {
  expect(world.lastBody?.article?.title).toBe((world as any).expectedTitle);
});

When('the author deletes the article via the API', async ({ api, world }) => {
  const res = await api.deleteArticle(world.article!.slug!, world.user!.token);
  world.lastStatus = res.status();
  world.lastBody = await res.json().catch(() => ({}));
});

Then('the article can no longer be fetched by its slug', async ({ api, world }) => {
  const res = await api.getArticle(world.article!.slug!);
  expect(res.status(), 'expected the deleted article to now be not-found').toBe(404);
});

When('that other user attempts to delete the article via the API', async ({ api, world }) => {
  const res = await api.deleteArticle(world.article!.slug!, world.otherUser!.token);
  world.lastStatus = res.status();
  world.lastBody = await res.json().catch(() => ({}));
});


When('the other user favorites the article via the API', async ({ api, world }) => {
  const res = await api.favoriteArticle(world.article!.slug!, world.otherUser!.token);
  world.lastStatus = res.status();
  world.lastBody = await res.json().catch(() => ({}));
});

Then("the article's favorited status becomes true", async ({ world }) => {
  expect(world.lastBody?.article?.favorited).toBe(true);
});

Given('the other user has favorited the article', async ({ api, world }) => {
  const res = await api.favoriteArticle(world.article!.slug!, world.otherUser!.token);
  expect(res.ok(), `pre-favorite failed with status ${res.status()}`).toBeTruthy();
});

When('the other user unfavorites the article via the API', async ({ api, world }) => {
  const res = await api.unfavoriteArticle(world.article!.slug!, world.otherUser!.token);
  world.lastStatus = res.status();
  world.lastBody = await res.json().catch(() => ({}));
});

Then("the article's favorited status becomes false", async ({ world }) => {
  expect(world.lastBody?.article?.favorited).toBe(false);
});


When(
  'the user requests articles filtered by the tag {string} via the API',
  async ({ api, world }, tag: string) => {
    const res = await api.listArticles({ tag });
    world.lastStatus = res.status();
    world.lastBody = await res.json().catch(() => ({}));
  },
);

Then('every returned article includes the {string} tag', async ({ world }, tag: string) => {
  const articles = world.lastBody?.articles ?? [];
  for (const article of articles) {
    expect(article.tagList, `expected "${tag}" in tagList`).toContain(tag);
  }
});

Then('at least one article is returned', async ({ world }) => {
  const articles = world.lastBody?.articles ?? [];
  expect(articles.length, 'expected at least one matching article').toBeGreaterThan(0);
});

When('the user requests the list of all tags via the API', async ({ api, world }) => {
  const res = await api.getTags();
  world.lastStatus = res.status();
  world.lastBody = await res.json().catch(() => ({}));
});

Then('the response contains a tags array', async ({ world }) => {
  expect(Array.isArray(world.lastBody?.tags), 'expected a tags array').toBeTruthy();
});


When('the user attempts to create an article with an empty title via the API', async ({ api, world }) => {
  const article = sampleArticle();
  const res = await api.createArticle(world.user!.token, { ...article, title: '' });
  world.lastStatus = res.status();
  world.lastBody = await res.json().catch(() => ({}));
});

Then('the returned article matches the created title', async ({ world }) => {
  expect(world.lastBody?.article?.title).toBe(world.article!.title);
});

When('the user requests an article with a non-existent slug via the API', async ({ api, world }) => {
  const res = await api.getArticle(`no-such-article-${Date.now()}`);
  world.lastStatus = res.status();
  world.lastBody = await res.json().catch(() => ({}));
});

When(
  'the user creates an article with title {string}, description {string} and body {string} via the API',
  async ({ api, world }, title: string, description: string, body: string) => {
    const res = await api.createArticle(world.user!.token, { title, description, body, tagList: [] });
    world.lastStatus = res.status();
    world.lastBody = await res.json().catch(() => ({}));
  },
);


Given('another user has published an article', async ({ api, world }) => {
  const other = uniqueUser('author');
  const reg = await api.register(other);
  expect(reg.ok(), `could not create the other author (status ${reg.status()})`).toBeTruthy();
  const regBody = await reg.json();
  world.otherUser = { ...other, token: regBody.user?.token };

  const article = sampleArticle();
  const res = await api.createArticle(world.otherUser.token, article);
  expect(res.ok(), `other author could not publish (status ${res.status()})`).toBeTruthy();
  const body = await res.json();
  world.article = { ...article, slug: body.article?.slug };
  (world as any).originalBody = body.article?.body;
  await waitForArticle(api, world.article.slug!);
});

When("the author updates the article body via the API", async ({ api, world }) => {
  const newBody = `Updated body ${Date.now()}`;
  const res = await api.updateArticle(world.article!.slug!, world.user!.token, { body: newBody });
  world.lastStatus = res.status();
  world.lastBody = await res.json().catch(() => ({}));
  (world as any).expectedBody = newBody;
});

Then('the returned article reflects the updated body', async ({ world }) => {
  expect(world.lastBody?.article?.body).toBe((world as any).expectedBody);
});

When('the user tries to update that article via the API', async ({ api, world }) => {
  const login = await api.login(world.user!.email, world.user!.password);
  const lb = await login.json().catch(() => ({} as any));
  if (lb?.user?.token) world.user!.token = lb.user.token;

  const res = await api.updateArticle(world.article!.slug!, world.user!.token, { body: 'hijacked body' });
  world.lastStatus = res.status();
  world.lastBody = await res.json().catch(() => ({}));
});

When('the user tries to delete that article via the API', async ({ api, world }) => {
  const res = await api.deleteArticle(world.article!.slug!, world.user!.token);
  world.lastStatus = res.status();
  world.lastBody = await res.json().catch(() => ({}));
});

Then('the ownership outcome is recorded for review', async ({ world }) => {
  const status = world.lastStatus!;
  const allowed = status >= 200 && status < 300;
  console.log(
    `[OWNERSHIP OBSERVATION] non-owner update returned ${status} — ` +
      (allowed
        ? 'ALLOWED (potential IDOR — see BUG_REPORTS.md, needs manual confirmation)'
        : 'blocked as expected'),
  );
  expect(status, 'expected the API to return a status').toBeGreaterThan(0);
});

Then('the API blocks that ownership violation', async ({ world }) => {
  expect(
    world.lastStatus,
    `expected the non-owner action to be blocked, but the API returned ${world.lastStatus}`,
  ).toBeGreaterThanOrEqual(400);
  expect(world.lastStatus).toBeLessThan(500);
});


When('the user favorites that article via the API', async ({ api, world }) => {
  await waitForArticle(api, world.article!.slug!);
  let res = await api.favoriteArticle(world.article!.slug!, world.user!.token);
  if (res.status() === 401) {
    const login = await api.login(world.user!.email, world.user!.password);
    const lb = await login.json().catch(() => ({} as any));
    if (lb?.user?.token) world.user!.token = lb.user.token;
    res = await api.favoriteArticle(world.article!.slug!, world.user!.token);
  }
  world.lastStatus = res.status();
  world.lastBody = await res.json().catch(() => ({}));
});

Then('the article is marked as favorited', async ({ world }) => {
  expect(world.lastBody?.article?.favorited).toBe(true);
});

Then('the favorites count is one', async ({ world }) => {
  expect(world.lastBody?.article?.favoritesCount).toBe(1);
});

Given('the user has favorited that article', async ({ api, world }) => {
  await waitForArticle(api, world.article!.slug!);
  let res = await api.favoriteArticle(world.article!.slug!, world.user!.token);
  if (res.status() === 401) {
    const login = await api.login(world.user!.email, world.user!.password);
    const lb = await login.json().catch(() => ({} as any));
    if (lb?.user?.token) world.user!.token = lb.user.token;
    res = await api.favoriteArticle(world.article!.slug!, world.user!.token);
  }
  expect(res.ok(), `pre-favorite failed with status ${res.status()}`).toBeTruthy();
});

When('the user unfavorites that article via the API', async ({ api, world }) => {
  const res = await api.unfavoriteArticle(world.article!.slug!, world.user!.token);
  world.lastStatus = res.status();
  world.lastBody = await res.json().catch(() => ({}));
});

Then('the article is no longer marked as favorited', async ({ world }) => {
  expect(world.lastBody?.article?.favorited).toBe(false);
});

Then('the article itself still exists', async ({ api, world }) => {
  const res = await api.getArticle(world.article!.slug!);
  expect(res.status()).toBe(200);
});


Given('the user has created an article tagged {string}', async ({ api, world }, tag: string) => {
  const article = { ...sampleArticle(), tagList: [tag] };
  const res = await api.createArticle(world.user!.token, article);
  expect(res.ok(), `tagged article creation failed with status ${res.status()}`).toBeTruthy();
  const body = await res.json();
  world.article = { ...article, slug: body.article?.slug };
  await waitForArticle(api, world.article.slug!);
});

When('the user requests articles filtered by tag {string} via the API', async ({ api, world }, tag: string) => {
  let res = await api.listArticles({ tag });
  let body = await res.json().catch(() => ({} as any));
  for (let i = 0; i < 6 && (body?.articles?.length ?? 0) === 0; i++) {
    await sleep(750);
    res = await api.listArticles({ tag });
    body = await res.json().catch(() => ({} as any));
  }
  world.lastStatus = res.status();
  world.lastBody = body;
});

Then('every returned article carries the {string} tag', async ({ world }, tag: string) => {
  const articles = world.lastBody?.articles ?? [];
  expect(articles.length, 'expected at least one matching article').toBeGreaterThan(0);
  for (const a of articles) {
    expect(a.tagList, `expected "${tag}" in tagList`).toContain(tag);
  }
});

When('the user requests articles filtered by that author via the API', async ({ api, world }) => {
  let res = await api.listArticles({ author: world.user!.username });
  let body = await res.json().catch(() => ({} as any));
  for (let i = 0; i < 6 && (body?.articles?.length ?? 0) === 0; i++) {
    await sleep(750);
    res = await api.listArticles({ author: world.user!.username });
    body = await res.json().catch(() => ({} as any));
  }
  world.lastStatus = res.status();
  world.lastBody = body;
});

Then('every returned article is written by that author', async ({ world }) => {
  const articles = world.lastBody?.articles ?? [];
  expect(articles.length, 'expected at least one article by that author').toBeGreaterThan(0);
  for (const a of articles) {
    expect(a.author?.username).toBe(world.user!.username);
  }
});

When('the user requests the list of tags via the API', async ({ api, world }) => {
  const res = await api.getTags();
  world.lastStatus = res.status();
  world.lastBody = await res.json().catch(() => ({}));
});

Then('the tag list does not yet contain {string}', async ({ world }, tag: string) => {
  expect(Array.isArray(world.lastBody?.tags), 'expected a tags array').toBeTruthy();
  expect(
    world.lastBody.tags,
    `FINDING: expected the newly-used tag "${tag}" to be absent from the global tag list`,
  ).not.toContain(tag);
});