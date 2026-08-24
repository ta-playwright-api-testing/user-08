import { type APIRequestContext, type APIResponse } from '@playwright/test';
import { type City } from '../types/api';
import { apiUrl } from './config';

export class CitiesApi {
  constructor(private readonly request: APIRequestContext) {}

  /** GET /api/cities — повернути масив міст. */
  async getAll(): Promise<City[]> {
    const response = await this.getAllRaw();
    return (await response.json()) as City[];
  }

  /** GET /api/city/{id} — одне місто. */
  async getById(id: number): Promise<City> {
    const response = await this.request.get(apiUrl(`/api/city/${id}`));
    return (await response.json()) as City;
  }

  /** Сирий response, якщо потрібен статус / headers. */
  async getAllRaw(): Promise<APIResponse> {
    return this.request.get(apiUrl('/api/cities'));
  }
}
