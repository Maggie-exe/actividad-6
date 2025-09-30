export interface User {
  id: number;
  first_name: string;
  last_name: string;
  username: string;
  email: string;
  image: string;
  _id: string;
  password?: string;
}

export interface UsersPageData {
  page: number;
  per_page: number;
  total: number;
  total_pages: number;
  data: User[];
}

export interface UsersPageResults {
  page: number;
  per_page: number;
  total: number;
  total_pages: number;
  results: User[];
}

export interface CreateUserPayload {
  first_name: string;
  last_name: string;
  email: string;
  username: string;
  image: string;
  // password?:
}

export interface UpdateUserPayload {
  first_name?: string;
  last_name?: string;
  email?: string;
  username?: string;
  image?: string;
}

export interface UsersPage {
  page: number;
  per_page: number;
  total: number;
  total_pages: number;
  data: User[];
}

export type UsersListResponse = UsersPageData | UsersPageResults | User[];
