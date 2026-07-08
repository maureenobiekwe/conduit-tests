export interface AuthUser {
  email: string;
  username: string;
  bio: string | null;
  image: string | null;
  token: string;
}

export interface UserResponse {
  user: AuthUser;
}

export interface Article {
  slug: string;
  title: string;
  description: string;
  body: string;
  tagList: string[];
  createdAt: string;
  updatedAt: string;
  favorited: boolean;
  favoritesCount: number;
  author: Profile;
}

export interface ArticleResponse {
  article: Article;
}

export interface ArticlesListResponse {
  articles: Article[];
  articlesCount: number;
}

export interface Profile {
  username: string;
  bio: string | null;
  image: string | null;
  following: boolean;
}

export interface ProfileResponse {
  profile: Profile;
}

export interface ErrorResponse {
  errors: Record<string, string[]>;
}
