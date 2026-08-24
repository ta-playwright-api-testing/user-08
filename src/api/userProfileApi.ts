import { type APIRequestContext } from '@playwright/test';
import { type UserResponse, type UserUpdateProfile } from '../types/api';
import { apiUrl } from './config';

export class UserProfileApi {
  constructor(private readonly request: APIRequestContext) {}

  /** GET /api/user/{id} з Authorization: Bearer <token>. */
  async getById(accessToken: string, userId: number): Promise<UserResponse> {
    const response = await this.request.get(apiUrl(`/api/user/${userId}`), {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    return (await response.json()) as UserResponse;
  }

  /**
   * PUT /api/user/{id}
   * У Swagger обов'язкові поля: email, phone, roleName.
   * Повертає новий номер телефону (як updateUserProfile() з лекції).
   */
  async updateUserProfile(
    accessToken: string,
    userId: number,
    profile: UserUpdateProfile,
  ): Promise<string> {
    await this.request.put(apiUrl(`/api/user/${userId}`), {
      headers: { Authorization: `Bearer ${accessToken}` },
      data: profile,
    });
    return profile.phone;
  }
}
