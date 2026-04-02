export interface safeUser {
  id: number;
  email: string;
  nickname: string;
  website?: string | null;
  is_admin: boolean;
}

export interface User extends safeUser {
  password?: string;
}

export interface Post {
  id: number;
  path: string;
  likes: number;
  contents: string;
  contents_hash: string;
  summary?: string;
  summary_version?: string;
}

export interface Comment {
  id: number;
  parent?: number;
  user_id: number;
  post_id: number;
  content: string;
  created_at: number;
}
