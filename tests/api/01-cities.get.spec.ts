import { test, expect } from '@playwright/test';
import { CitiesApi } from '../../src/api/citiesApi';
import { type City } from '../../src/types/api';

/**
 * TASK 1 — GET /api/cities
 * Див. README → Завдання 1.
 *
 * Зніміть test.skip, коли хелпер і асерти готові.
 */

function expectCitySchema(city: City) {
  expect(city).toEqual(
    expect.objectContaining({
      id: expect.any(Number),
      name: expect.any(String),
      latitude: expect.any(Number),
      longitude: expect.any(Number),
    }),
  );
}

test.describe('GET /api/cities', () => {
  test('should return a list of cities with expected schema', async ({ request }) => {
    const citiesApi = new CitiesApi(request);
    const response = await citiesApi.getAllRaw();
    const cities = await citiesApi.getAll();

    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');
    expect(Array.isArray(cities)).toBe(true);
    expect(cities).toHaveLength(11);

    for (const city of cities) {
      expectCitySchema(city);
    }

    expect(cities).toContainEqual(expect.objectContaining({ id: 1, name: 'Київ' }));
  });

  test('should return a city by id', async ({ request }) => {
    const citiesApi = new CitiesApi(request);
    const city = await citiesApi.getById(1);

    expectCitySchema(city);
    expect(city.id).toBe(1);
    expect(city.name).toBe('Київ');
  });
});
