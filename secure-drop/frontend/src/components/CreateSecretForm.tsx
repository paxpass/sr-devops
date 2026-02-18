import { useState } from 'react'
import { ApiError } from '../types'

interface CreateSecretFormProps {
  onSubmit: (data: {
    text: string
    ttlSeconds?: number
    maxViews?: number
  }) => Promise<void>
  isLoading?: boolean
}

interface FormErrors {
  text?: string
  ttlSeconds?: string
  maxViews?: string
  server?: string
}

export function CreateSecretForm({
  onSubmit,
  isLoading = false,
}: CreateSecretFormProps) {
  const [formData, setFormData] = useState({
    text: '',
    ttlSeconds: '',
    maxViews: '',
  })
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitting, setSubmitting] = useState(false)

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {}

    if (!formData.text.trim()) {
      newErrors.text = 'Secret text is required'
    }

    if (formData.ttlSeconds && formData.ttlSeconds !== '') {
      const ttlNum = parseInt(formData.ttlSeconds, 10)
      if (isNaN(ttlNum) || ttlNum <= 0) {
        newErrors.ttlSeconds = 'TTL must be a positive number'
      } else if (ttlNum > 2592000) {
        newErrors.ttlSeconds = 'TTL must not exceed 30 days (2,592,000 seconds)'
      }
    }

    if (formData.maxViews && formData.maxViews !== '') {
      const viewsNum = parseInt(formData.maxViews, 10)
      if (isNaN(viewsNum) || viewsNum < 1) {
        newErrors.maxViews = 'Max views must be at least 1'
      } else if (viewsNum > 100) {
        newErrors.maxViews = 'Max views must not exceed 100'
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrors({})

    if (!validateForm()) {
      return
    }

    setSubmitting(true)
    try {
      await onSubmit({
        text: formData.text,
        ttlSeconds: formData.ttlSeconds ? parseInt(formData.ttlSeconds, 10) : undefined,
        maxViews: formData.maxViews ? parseInt(formData.maxViews, 10) : undefined,
      })
      setFormData({ text: '', ttlSeconds: '', maxViews: '' })
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.details) {
          const serverErrors: FormErrors = {}
          Object.entries(error.details).forEach(([field, messages]) => {
            if (field in serverErrors || field === 'text' || field === 'ttlSeconds' || field === 'maxViews') {
              serverErrors[field as keyof FormErrors] = messages[0]
            }
          })
          if (Object.keys(serverErrors).length > 0) {
            setErrors(serverErrors)
          } else {
            setErrors({ server: error.serverMessage || 'An error occurred. Please try again.' })
          }
        } else {
          setErrors({ server: error.serverMessage || `Error ${error.status}: Failed to create secret` })
        }
      } else {
        setErrors({ server: 'An unexpected error occurred' })
      }
    } finally {
      setSubmitting(false)
    }
  }

  const handleInputChange = (
    e: React.ChangeEvent<HTMLTextAreaElement | HTMLInputElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
    // Clear error for this field when user starts typing
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({
        ...prev,
        [name]: undefined,
      }))
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      {errors.server && (
        <div
          role="alert"
          className="p-4 bg-secure-danger/10 border border-secure-danger/30 rounded-lg text-secure-danger"
        >
          {errors.server}
        </div>
      )}

      <div>
        <label htmlFor="secret-text" className="block text-sm font-medium text-gray-300 mb-2">
          Secret Text <span aria-hidden="true">*</span>
        </label>
        <textarea
          id="secret-text"
          name="text"
          value={formData.text}
          onChange={handleInputChange}
          placeholder="Enter your secret message, password, API key, etc."
          rows={6}
          required
          className={`w-full px-4 py-3 bg-secure-darker border rounded-lg text-white placeholder-gray-500 focus:outline-none transition-colors resize-y ${
            errors.text
              ? 'border-secure-danger focus:border-secure-danger focus:ring-1 focus:ring-secure-danger'
              : 'border-gray-600 focus:border-secure-accent focus:ring-1 focus:ring-secure-accent'
          }`}
          aria-label="Secret text to share"
          aria-required="true"
          aria-invalid={!!errors.text}
          aria-describedby={errors.text ? 'secret-text-error' : undefined}
        />
        {errors.text && (
          <p id="secret-text-error" role="alert" className="mt-2 text-sm text-secure-danger">
            {errors.text}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="ttlSeconds" className="block text-sm font-medium text-gray-300 mb-2">
            TTL (seconds)
          </label>
          <input
            id="ttlSeconds"
            type="number"
            name="ttlSeconds"
            value={formData.ttlSeconds}
            onChange={handleInputChange}
            placeholder="e.g., 3600 (1 hour)"
            min="1"
            max="2592000"
            className={`w-full px-4 py-3 bg-secure-darker border rounded-lg text-white placeholder-gray-500 focus:outline-none transition-colors ${
              errors.ttlSeconds
                ? 'border-secure-danger focus:border-secure-danger focus:ring-1 focus:ring-secure-danger'
                : 'border-gray-600 focus:border-secure-accent focus:ring-1 focus:ring-secure-accent'
            }`}
            aria-label="Time to live in seconds"
            aria-invalid={!!errors.ttlSeconds}
            aria-describedby={errors.ttlSeconds ? 'ttl-error' : 'ttl-help'}
          />
          {errors.ttlSeconds ? (
            <p id="ttl-error" role="alert" className="mt-2 text-sm text-secure-danger">
              {errors.ttlSeconds}
            </p>
          ) : (
            <p id="ttl-help" className="mt-1 text-xs text-gray-500">
              Leave empty for no expiration
            </p>
          )}
        </div>

        <div>
          <label htmlFor="maxViews" className="block text-sm font-medium text-gray-300 mb-2">
            Max Views
          </label>
          <input
            id="maxViews"
            type="number"
            name="maxViews"
            value={formData.maxViews}
            onChange={handleInputChange}
            placeholder="1"
            min="1"
            max="100"
            className={`w-full px-4 py-3 bg-secure-darker border rounded-lg text-white placeholder-gray-500 focus:outline-none transition-colors ${
              errors.maxViews
                ? 'border-secure-danger focus:border-secure-danger focus:ring-1 focus:ring-secure-danger'
                : 'border-gray-600 focus:border-secure-accent focus:ring-1 focus:ring-secure-accent'
            }`}
            aria-label="Maximum number of views allowed"
            aria-invalid={!!errors.maxViews}
            aria-describedby={errors.maxViews ? 'max-views-error' : 'max-views-help'}
          />
          {errors.maxViews ? (
            <p id="max-views-error" role="alert" className="mt-2 text-sm text-secure-danger">
              {errors.maxViews}
            </p>
          ) : (
            <p id="max-views-help" className="mt-1 text-xs text-gray-500">
              Default: 1 (burn after reading)
            </p>
          )}
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoading || submitting}
        className="w-full px-6 py-3 bg-secure-accent hover:bg-secure-accent-hover text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {submitting || isLoading ? 'Creating Secret...' : 'Create Secret'}
      </button>
    </form>
  )
}
