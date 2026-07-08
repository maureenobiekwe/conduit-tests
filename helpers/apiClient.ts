import { APIRequestContext, APIResponse } from '@playwright/test';
import { NewUser } from './testData';

export const API_BASE = 'https://api.realworld.show/api';

function authHeader(token?: string): Record<string, string> {
  return token ? { Authorization: `Token ${token}` } : {};
}

export interface ListParams {
  limit?: number;
  offset?: number;
  tag?: string;
  author?: string;
  favorited?: string;
}

export class ApiClient {
  constructor(private readonly request: APIRequestContext) {}

  register(user: NewUser): Promise<APIResponse> {
    return this.request.post(`${API_BASE}/users`, { data: { user } });
  }

  login(email: string, password: string): Promise<APIResponse> {
    return this.request.post(`${API_BASE}/users/login`, {
      data: { user: { email, password } },
    });
  }

  createArticle(
    token: string | undefined,
    article: { title: string; description: string; body: string; tagList: string[] },
  ): Promise<APIResponse> {
    return this.request.post(`${API_BASE}/articles`, {
      data: { article },
      headers: authHeader(token),
    });
  }

  listArticles(params: ListParams = {}): Promise<APIResponse> {
    const query: Record<string, string | number | boolean> = {};
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined) query[key] = value;
    }
    return this.request.get(`${API_BASE}/articles`, { params: query });
  }

  getProfile(username: string, token?: string): Promise<APIResponse> {
    return this.request.get(`${API_BASE}/profiles/${username}`, {
      headers: authHeader(token),
    });
  }

  follow(username: string, token?: string): Promise<APIResponse> {
    return this.request.post(`${API_BASE}/profiles/${username}/follow`, {
      headers: authHeader(token),
    });
  }

  unfollow(username: string, token?: string): Promise<APIResponse> {
    return this.request.delete(`${API_BASE}/profiles/${username}/follow`, {
      headers: authHeader(token),
    });
  }
}
