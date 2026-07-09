export interface NewUser {
  username: string;
  email: string;
  password: string;
}

let counter = 0;

function uniqueadd(): string {
  counter += 1;
  return `${Date.now()}${counter}`;
}

export function uniqueUser(prefix = 'qa'): NewUser {
  const s = uniqueadd();
  return {
    username: `${prefix}_${s}`,
    email: `${prefix}_${s}@example.test`,
   password: process.env.TEST_USER_PASSWORD || 'FallbackSecurePass123!',
  };
}

export function sampleArticle() {
  const s = uniqueadd();
  return {
    title: `Generated Test Article ${s}`,
    description: 'An article created for testing.',
    body: 'To verify if article can be created automatically',
    tagList: ['automation', 'qa', 'playwright'],
  };
}
