import { describe, it, expect, beforeEach, vi } from 'vitest'
import { ApiClient } from '../api'
import { ApiError } from '../../types'

describe('ApiClient', () => {
  let client: ApiClient

  beforeEach(() => {
    client = new ApiClient('http://test-api.local')
    vi.clearAllMocks()
  })

  it('should make a GET request successfully', async () => {
    const mockData = { id: '123', text: 'test' }
    global.fetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true, data: mockData }),
    })

    const result = await client.get('/test')
    expect(result).toEqual(mockData)
    expect(global.fetch).toHaveBeenCalledWith(
      'http://test-api.local/test',
      expect.objectContaining({ method: 'GET' })
    )
  })

  it('should make a POST request successfully', async () => {
    const payload = { text: 'secret' }
    const mockData = { id: '123', url: 'http://test' }
    global.fetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true, data: mockData }),
    })

    const result = await client.post('/secrets', payload)
    expect(result).toEqual(mockData)
    expect(global.fetch).toHaveBeenCalledWith(
      'http://test-api.local/secrets',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify(payload),
      })
    )
  })

  it('should throw ApiError on failed response', async () => {
    global.fetch = vi.fn().mockResolvedValueOnce({
      ok: false,
      status: 404,
      json: async () => ({ error: 'Not found' }),
    })

    await expect(client.get('/nonexistent')).rejects.toThrow(ApiError)
  })

  it('should handle response errors with details', async () => {
    const errorDetails = { field: ['error message'] }
    global.fetch = vi.fn().mockResolvedValueOnce({
      ok: false,
      status: 400,
      json: async () => ({ error: 'Validation failed', details: errorDetails }),
    })

    try {
      await client.post('/test', {})
    } catch (error) {
      expect(error).toBeInstanceOf(ApiError)
      if (error instanceof ApiError) {
        expect(error.status).toBe(400)
        expect(error.details).toEqual(errorDetails)
      }
    }
  })
})
