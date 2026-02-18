import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CreateSecretForm } from '../CreateSecretForm'

describe('CreateSecretForm', () => {
  it('should render form fields', () => {
    const handleSubmit = vi.fn()
    render(<CreateSecretForm onSubmit={handleSubmit} />)

    expect(screen.getByLabelText(/secret text to share/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/time to live in seconds/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/maximum number of views allowed/i)).toBeInTheDocument()
  })

  it('should show validation error when text is empty', async () => {
    const user = userEvent.setup()
    const handleSubmit = vi.fn()
    render(<CreateSecretForm onSubmit={handleSubmit} />)

    const button = screen.getByRole('button', { name: /create secret/i })
    await user.click(button)

    expect(screen.getByText(/secret text is required/i)).toBeInTheDocument()
    expect(handleSubmit).not.toHaveBeenCalled()
  })

  it('should show validation error for invalid TTL', async () => {
    const user = userEvent.setup()
    const handleSubmit = vi.fn()
    render(<CreateSecretForm onSubmit={handleSubmit} />)

    const textInput = screen.getByLabelText(/secret text to share/i)
    const ttlInput = screen.getByLabelText(/time to live in seconds/i)

    await user.type(textInput, 'secret message')
    await user.type(ttlInput, '-1')

    const button = screen.getByRole('button', { name: /create secret/i })
    await user.click(button)

    expect(screen.getByText(/ttl must be a positive number/i)).toBeInTheDocument()
    expect(handleSubmit).not.toHaveBeenCalled()
  })

  it('should show validation error for invalid max views', async () => {
    const user = userEvent.setup()
    const handleSubmit = vi.fn()
    render(<CreateSecretForm onSubmit={handleSubmit} />)

    const textInput = screen.getByLabelText(/secret text to share/i)
    const viewsInput = screen.getByLabelText(/maximum number of views allowed/i)

    await user.type(textInput, 'secret message')
    await user.type(viewsInput, '0')

    const button = screen.getByRole('button', { name: /create secret/i })
    await user.click(button)

    expect(screen.getByText(/max views must be at least 1/i)).toBeInTheDocument()
    expect(handleSubmit).not.toHaveBeenCalled()
  })

  it('should submit form with valid data', async () => {
    const user = userEvent.setup()
    const handleSubmit = vi.fn().mockResolvedValue(undefined)
    render(<CreateSecretForm onSubmit={handleSubmit} />)

    const textInput = screen.getByLabelText(/secret text to share/i)
    const ttlInput = screen.getByLabelText(/time to live in seconds/i)

    await user.type(textInput, 'my secret')
    await user.type(ttlInput, '3600')

    const button = screen.getByRole('button', { name: /create secret/i })
    await user.click(button)

    expect(handleSubmit).toHaveBeenCalledWith({
      text: 'my secret',
      ttlSeconds: 3600,
      maxViews: undefined,
    })
  })

  it('should display server error message', async () => {
    const user = userEvent.setup()
    const handleSubmit = vi.fn().mockRejectedValue(
      new Error('Server error')
    )
    render(<CreateSecretForm onSubmit={handleSubmit} />)

    const textInput = screen.getByLabelText(/secret text to share/i)
    await user.type(textInput, 'secret')

    const button = screen.getByRole('button', { name: /create secret/i })
    await user.click(button)

    // Wait for error to appear
    const error = await screen.findByRole('alert')
    expect(error).toBeInTheDocument()
  })
})
