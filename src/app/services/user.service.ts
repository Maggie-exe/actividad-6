import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CreateUserPayload, User, UsersListResponse, UpdateUserPayload } from '../models/user.model';


@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly baseApi = 'https://peticiones.online/api/users';

  constructor(private http: HttpClient) {}

  createUser(payload: CreateUserPayload): Observable<User> {
    return this.http.post<User>(this.baseApi, payload);
  }

   getUsers(page = 1): Observable<UsersListResponse> {
    return this.http.get<UsersListResponse>(`${this.baseApi}?page=${page}`);
  }

   getUserById(id: number | string): Observable<User> {
    return this.http.get<User>(`${this.baseApi}/${id}`);
  }

  updateUser(id: string | number, payload: UpdateUserPayload) {
  return this.http.put(`${this.baseApi}/${id}`, payload);
}

  deleteUser(id: number | string): Observable<any> {
  return this.http.delete<User | { error: string }>(`${this.baseApi}/${id}`);
}

}


