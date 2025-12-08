import { useState, useEffect, useCallback } from 'react'
import { useAuth0 } from '@auth0/auth0-react'
import { API_BASE_URL } from '../utils/constants'
import {
  UserIcon,
  EnvelopeIcon,
  BuildingOfficeIcon,
  PhoneIcon,
  GlobeAltIcon,
  PencilIcon,
  CheckIcon,
  CheckCircleIcon,
  XMarkIcon,
  XCircleIcon,
} from '@heroicons/react/24/outline'
import { toast } from 'react-hot-toast'

interface UserProfile {
  name: string
  email: string
  company: string
  phone: string
  website: string
  bio: string
}

interface ApiUserProperty {
  id: number | null
  category: string | null
  company?: string
  phone_number?: string
  website?: string
  bio?: string
  member_since?: string
  account_id?: string
}

export default function Profile() {
  const { user, getAccessTokenSilently } = useAuth0()
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [profile, setProfile] = useState<UserProfile>({
    name: user?.name || '',
    email: user?.email || '',
    company: '',
    phone: '',
    website: '',
    bio: '',
  })
  const [originalProfile, setOriginalProfile] = useState<UserProfile>({
    name: user?.name || '',
    email: user?.email || '',
    company: '',
    phone: '',
    website: '',
    bio: '',
  })
  const [accountId, setAccountId] = useState<string>('')
  const [memberSince, setMemberSince] = useState<string>('')

  // Format phone number (US format: +1-XXX-XXX-XXXX)
  const formatPhoneNumber = (value: string): string => {
    // Remove all non-digit characters
    const digits = value.replace(/\D/g, '')
    
    // If starts with 1, treat as US number with country code
    if (digits.length > 0 && digits[0] === '1') {
      const rest = digits.slice(1)
      if (rest.length <= 3) {
        return `+1-${rest}`
      } else if (rest.length <= 6) {
        return `+1-${rest.slice(0, 3)}-${rest.slice(3)}`
      } else if (rest.length <= 10) {
        return `+1-${rest.slice(0, 3)}-${rest.slice(3, 6)}-${rest.slice(6)}`
      } else {
        // Too many digits, truncate to 10
        return `+1-${rest.slice(0, 3)}-${rest.slice(3, 6)}-${rest.slice(6, 10)}`
      }
    } else {
      // No country code, assume US number
      if (digits.length <= 3) {
        return digits
      } else if (digits.length <= 6) {
        return `${digits.slice(0, 3)}-${digits.slice(3)}`
      } else if (digits.length <= 10) {
        return `+1-${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`
      } else {
        // Too many digits, truncate to 10
        return `+1-${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6, 10)}`
      }
    }
  }

  // Validate phone number (10 digits for US number, 11 if starts with 1)
  const isValidPhoneNumber = (value: string): boolean => {
    const digits = value.replace(/\D/g, '')
    // Must have 10 digits (US number) or 11 digits (with country code 1)
    if (digits.length === 10) return true
    if (digits.length === 11 && digits[0] === '1') return true
    return false
  }

  // Validate website URL format
  const isValidWebsite = (value: string): boolean => {
    if (!value.trim()) return true // Empty is valid (optional field)
    
    try {
      // Try to create a URL object - this validates the format
      const url = new URL(value)
      // Check if it's http or https
      return url.protocol === 'http:' || url.protocol === 'https:'
    } catch {
      // If URL constructor throws, try adding https:// prefix
      try {
        const urlWithProtocol = value.startsWith('http://') || value.startsWith('https://') 
          ? value 
          : `https://${value}`
        const url = new URL(urlWithProtocol)
        return url.protocol === 'http:' || url.protocol === 'https:'
      } catch {
        return false
      }
    }
  }

  // Format website URL (add https:// if missing)
  const formatWebsite = (value: string): string => {
    if (!value.trim()) return value
    
    // If already has protocol, return as is
    if (value.startsWith('http://') || value.startsWith('https://')) {
      return value
    }
    
    // Otherwise add https://
    return `https://${value}`
  }

  const fetchUserProperties = useCallback(async () => {
    if (!user) {
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    try {
      const accessToken = await getAccessTokenSilently({
        authorizationParams: {
          audience: import.meta.env.VITE_AUTH0_AUDIENCE,
          scope: 'openid profile email',
        },
  })

      const response = await fetch(`${API_BASE_URL}/api/users/me/properties`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
      })

      if (!response.ok) {
        throw new Error('Failed to fetch user properties')
      }

      const data: ApiUserProperty[] = await response.json()
      const userProperty = data && data.length > 0 ? data[0] : null

      const updatedProfile: UserProfile = {
        name: user?.name || '',
        email: user?.email || '',
        company: userProperty?.company || '',
        phone: userProperty?.phone_number || '',
        website: userProperty?.website || '',
        bio: userProperty?.bio || '',
      }

      setProfile(updatedProfile)
      setOriginalProfile(updatedProfile)
      
      // Set account info from response
      if (userProperty?.account_id) {
        setAccountId(userProperty.account_id)
      }
      if (userProperty?.member_since) {
        setMemberSince(userProperty.member_since)
      }
    } catch (error) {
      console.error('Error fetching user properties:', error)
      toast.error('Failed to load profile data', {
        duration: 5000,
        position: 'top-right',
        style: {
          background: '#ffffff',
          color: '#111827',
          padding: '12px 16px',
          borderRadius: '6px',
          fontSize: '12px',
          boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
        },
        icon: <XCircleIcon className="h-5 w-5 text-red-600" />,
  })
    } finally {
      setIsLoading(false)
    }
  }, [user, getAccessTokenSilently])

  useEffect(() => {
    fetchUserProperties()
  }, [fetchUserProperties])

  const handleInputChange = (field: keyof UserProfile, value: string) => {
    setProfile((prev) => ({ ...prev, [field]: value }))
  }

  const handleSave = async () => {
    if (!user) return

    // Validate phone number if provided
    if (profile.phone && !isValidPhoneNumber(profile.phone)) {
      toast.error('Please enter a valid phone number (10 digits)', {
        duration: 3000,
        position: 'top-right',
        style: {
          background: '#ffffff',
          color: '#111827',
          padding: '12px 16px',
          borderRadius: '6px',
          fontSize: '12px',
          boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
        },
        icon: <XCircleIcon className="h-5 w-5 text-red-600" />,
      })
      return
    }

    // Validate website if provided
    if (profile.website && !isValidWebsite(profile.website)) {
      toast.error('Please enter a valid website URL (e.g., https://example.com)', {
        duration: 3000,
        position: 'top-right',
        style: {
          background: '#ffffff',
          color: '#111827',
          padding: '12px 16px',
          borderRadius: '6px',
          fontSize: '12px',
          boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
        },
        icon: <XCircleIcon className="h-5 w-5 text-red-600" />,
      })
      return
    }

    setIsSaving(true)
    try {
      const accessToken = await getAccessTokenSilently({
        authorizationParams: {
          audience: import.meta.env.VITE_AUTH0_AUDIENCE,
          scope: 'openid profile email',
        },
      })

      // Format phone number and website before sending
      const formattedPhone = profile.phone ? formatPhoneNumber(profile.phone) : ''
      const formattedWebsite = profile.website ? formatWebsite(profile.website) : ''

      const response = await fetch(`${API_BASE_URL}/api/users/me/properties`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          company: profile.company || '',
          phone_number: formattedPhone || '',
          website: formattedWebsite || '',
          bio: profile.bio || '',
        }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.detail || errorData.message || 'Failed to update profile')
      }

      const updatedProperty: ApiUserProperty = await response.json()

      // Update profile with response data
      const updatedProfile: UserProfile = {
        ...profile,
        company: updatedProperty.company || '',
        phone: updatedProperty.phone_number || '',
        website: updatedProperty.website || '',
        bio: updatedProperty.bio || '',
      }

      setProfile(updatedProfile)
      setOriginalProfile(updatedProfile)
      
      // Update account info from response
      if (updatedProperty.account_id) {
        setAccountId(updatedProperty.account_id)
      }
      if (updatedProperty.member_since) {
        setMemberSince(updatedProperty.member_since)
      }
      
    setIsEditing(false)

    toast.success('Profile updated', {
      duration: 5000,
      position: 'top-right',
      style: {
        background: '#ffffff',
        color: '#111827',
        padding: '12px 16px',
        borderRadius: '6px',
        fontSize: '12px',
        boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
      },
      icon: <CheckCircleIcon className="h-5 w-5 text-green-600" />,
    })
    } catch (error) {
      console.error('Error updating profile:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to update profile. Please try again.', {
        duration: 5000,
        position: 'top-right',
        style: {
          background: '#ffffff',
          color: '#111827',
          padding: '12px 16px',
          borderRadius: '6px',
          fontSize: '12px',
          boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
        },
        icon: <XCircleIcon className="h-5 w-5 text-red-600" />,
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancel = () => {
    setIsEditing(false)
    // Reset to original values
    setProfile(originalProfile)
  }

  return (
    <div className="space-y-8 pb-8">
      {/* Profile Information */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-8 py-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">Profile Information</h2>
            {!isEditing ? (
              <button
                onClick={() => setIsEditing(true)}
                className="text-sm text-primary-600 hover:text-primary-700 font-semibold transition-colors flex items-center space-x-1"
              >
                <PencilIcon className="h-4 w-4" />
                <span>Edit</span>
              </button>
            ) : (
              <div className="flex items-center space-x-2">
                <button
                  onClick={handleCancel}
                  className="text-sm text-gray-600 hover:text-gray-700 font-semibold transition-colors flex items-center space-x-1"
                >
                  <XMarkIcon className="h-4 w-4" />
                  <span>Cancel</span>
                </button>
                <button
                  onClick={handleSave}
                  disabled={isSaving}
                  className="text-sm text-primary-600 hover:text-primary-700 font-semibold transition-colors flex items-center space-x-1 disabled:opacity-50"
                >
                  <CheckIcon className="h-4 w-4" />
                  <span>{isSaving ? 'Saving...' : 'Save'}</span>
                </button>
              </div>
            )}
          </div>
        </div>
        <div className="p-8">
          {isLoading ? (
            <div className="py-12 text-center">
              <div className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-solid border-gray-400 border-r-transparent"></div>
              <p className="mt-4 text-sm font-medium text-gray-500">Loading profile...</p>
            </div>
          ) : (
          <div className="space-y-6">
            {/* Profile Picture */}
            <div className="flex items-center space-x-6">
              {user?.picture ? (
                <img
                  src={user.picture}
                  alt={user?.name || 'User avatar'}
                  className="h-24 w-24 rounded-full border-2 border-gray-200"
                />
              ) : (
                <div className="h-24 w-24 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-2xl font-bold">
                  {profile.name
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .toUpperCase()}
                </div>
              )}
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{profile.name}</h3>
                <p className="text-sm text-gray-500">{profile.email}</p>
              </div>
            </div>

            {/* Form Fields */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {/* Name */}
              <div>
                <label htmlFor="name" className="block text-sm font-semibold text-gray-700 mb-2">
                  Full Name
                </label>
                {isEditing ? (
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <UserIcon className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      id="name"
                      value={profile.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      placeholder="Enter your name"
                      className="block w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors bg-white"
                    />
                  </div>
                ) : (
                  <div className="flex items-center space-x-2 text-gray-900">
                    <UserIcon className="h-5 w-5 text-gray-400" />
                    <span>{profile.name || <span className="text-gray-400 italic">Enter your name</span>}</span>
                  </div>
                )}
              </div>

              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
                  Email Address
                </label>
                {isEditing ? (
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <EnvelopeIcon className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="email"
                      id="email"
                      value={profile.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      placeholder="Enter your email"
                      className="block w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors bg-white"
                    />
                  </div>
                ) : (
                  <div className="flex items-center space-x-2 text-gray-900">
                    <EnvelopeIcon className="h-5 w-5 text-gray-400" />
                    <span>{profile.email || <span className="text-gray-400 italic">Enter your email</span>}</span>
                  </div>
                )}
              </div>

              {/* Company */}
              <div>
                <label htmlFor="company" className="block text-sm font-semibold text-gray-700 mb-2">
                  Company
                </label>
                {isEditing ? (
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <BuildingOfficeIcon className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      id="company"
                      value={profile.company}
                      onChange={(e) => handleInputChange('company', e.target.value)}
                      placeholder="Enter company name"
                      className="block w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors bg-white"
                    />
                  </div>
                ) : (
                  <div className="flex items-center space-x-2 text-gray-900">
                    <BuildingOfficeIcon className="h-5 w-5 text-gray-400" />
                    <span>{profile.company || <span className="text-gray-400 italic">Enter company name</span>}</span>
                  </div>
                )}
              </div>

              {/* Phone */}
              <div>
                <label htmlFor="phone" className="block text-sm font-semibold text-gray-700 mb-2">
                  Phone Number
                </label>
                {isEditing ? (
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <PhoneIcon className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="tel"
                      id="phone"
                      value={profile.phone}
                      onChange={(e) => {
                        const formatted = formatPhoneNumber(e.target.value)
                        handleInputChange('phone', formatted)
                      }}
                      placeholder="Enter phone number"
                      className="block w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors bg-white"
                    />
                  </div>
                ) : (
                  <div className="flex items-center space-x-2 text-gray-900">
                    <PhoneIcon className="h-5 w-5 text-gray-400" />
                    <span>{profile.phone || <span className="text-gray-400 italic">Enter phone number</span>}</span>
                  </div>
                )}
              </div>

              {/* Website */}
              <div>
                <label htmlFor="website" className="block text-sm font-semibold text-gray-700 mb-2">
                  Website
                </label>
                {isEditing ? (
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <GlobeAltIcon className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="url"
                      id="website"
                      value={profile.website}
                      onChange={(e) => {
                        // Allow user to type freely, but format on blur
                        handleInputChange('website', e.target.value)
                      }}
                      onBlur={(e) => {
                        // Format website URL when user leaves the field
                        if (e.target.value.trim()) {
                          const formatted = formatWebsite(e.target.value)
                          handleInputChange('website', formatted)
                        }
                      }}
                      placeholder="Enter website"
                      className="block w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors bg-white"
                    />
                  </div>
                ) : (
                  <div className="flex items-center space-x-2 text-gray-900">
                    <GlobeAltIcon className="h-5 w-5 text-gray-400" />
                    {profile.website ? (
                    <a
                        href={formatWebsite(profile.website)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary-600 hover:text-primary-700 hover:underline"
                    >
                      {profile.website}
                    </a>
                    ) : (
                      <span className="text-gray-400 italic">Enter website</span>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Bio */}
            <div>
              <label htmlFor="bio" className="block text-sm font-semibold text-gray-700 mb-2">
                Bio
              </label>
              {isEditing ? (
                <textarea
                  id="bio"
                  rows={4}
                  value={profile.bio}
                  onChange={(e) => handleInputChange('bio', e.target.value)}
                  placeholder="Enter bio"
                  className="block w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors bg-white resize-none"
                />
              ) : (
                <p className="text-gray-900">{profile.bio || <span className="text-gray-400 italic">Enter bio</span>}</p>
              )}
            </div>
          </div>
          )}
        </div>
      </div>

      {/* Account Information */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-8 py-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
          <h2 className="text-xl font-semibold text-gray-900">Account Information</h2>
        </div>
        <div className="p-8">
          <div className="space-y-4">
            <div className="flex items-center justify-between py-3 border-b border-gray-100">
              <div>
                <p className="text-sm font-medium text-gray-900">Account ID</p>
                <p className="text-xs text-gray-500 mt-0.5">Unique identifier for your account</p>
              </div>
              <span className="text-sm font-mono text-gray-600">
                {(() => {
                  const baseAccountId = accountId || (user?.sub ? user.sub : 'N/A')
                  if (baseAccountId === 'N/A') return 'N/A'
                  
                  // Get created_at timestamp (prefer memberSince, fallback to user.created_at)
                  const createdAt = memberSince || user?.created_at
                  if (!createdAt) return baseAccountId
                  
                  // Extract digits from timestamp positions matching "2025-11-18T21:49:31" -> "214931"
                  // Pattern: year[1] + hour[1] + minute[0] + minute[1] + second[0] + second[1]
                  try {
                    const date = new Date(createdAt)
                    const isoString = date.toISOString() // Format: "2025-11-18T21:49:31.072Z"
                    const year = isoString.substring(0, 4) // "2025"
                    const hour = isoString.substring(11, 13) // "21"
                    const minute = isoString.substring(14, 16) // "49"
                    const second = isoString.substring(17, 19) // "31"
                    // Extract: year[1] (2), hour[1] (1), minute[0] (4), minute[1] (9), second[0] (3), second[1] (1)
                    const prefix = `${year[1]}${hour[1]}${minute[0]}${minute[1]}${second[0]}${second[1]}`
                    return `${prefix}-${baseAccountId}`
                  } catch {
                    return baseAccountId
                  }
                })()}
              </span>
            </div>
            <div className="flex items-center justify-between py-3 border-b border-gray-100">
              <div>
                <p className="text-sm font-medium text-gray-900">Member Since</p>
                <p className="text-xs text-gray-500 mt-0.5">When you joined Lively</p>
              </div>
              <span className="text-sm text-gray-600">
                {memberSince
                  ? new Date(memberSince).toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })
                  : user?.created_at
                  ? new Date(user.created_at).toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })
                  : 'N/A'}
              </span>
            </div>
          </div>
        </div>
      </div>

    </div>
  )
}
