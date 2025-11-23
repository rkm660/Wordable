import { useState, useEffect, useCallback } from 'react'
import { useAuth0 } from '@auth0/auth0-react'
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
  id: number
  category: string
  company?: string
  phone_number?: string
  website?: string
  bio?: string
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
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'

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

    setIsSaving(true)
    try {
      const accessToken = await getAccessTokenSilently({
        authorizationParams: {
          audience: import.meta.env.VITE_AUTH0_AUDIENCE,
          scope: 'openid profile email',
        },
      })

      const response = await fetch(`${API_BASE_URL}/api/users/me/properties`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          company: profile.company || null,
          phone_number: profile.phone || null,
          website: profile.website || null,
          bio: profile.bio || null,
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
                      className="block w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors bg-white"
                    />
                  </div>
                ) : (
                  <div className="flex items-center space-x-2 text-gray-900">
                    <UserIcon className="h-5 w-5 text-gray-400" />
                    <span>{profile.name}</span>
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
                      className="block w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors bg-white"
                    />
                  </div>
                ) : (
                  <div className="flex items-center space-x-2 text-gray-900">
                    <EnvelopeIcon className="h-5 w-5 text-gray-400" />
                    <span>{profile.email}</span>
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
                      className="block w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors bg-white"
                    />
                  </div>
                ) : (
                  <div className="flex items-center space-x-2 text-gray-900">
                    <BuildingOfficeIcon className="h-5 w-5 text-gray-400" />
                    <span>{profile.company}</span>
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
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      className="block w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors bg-white"
                    />
                  </div>
                ) : (
                  <div className="flex items-center space-x-2 text-gray-900">
                    <PhoneIcon className="h-5 w-5 text-gray-400" />
                    <span>{profile.phone}</span>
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
                      onChange={(e) => handleInputChange('website', e.target.value)}
                      className="block w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors bg-white"
                    />
                  </div>
                ) : (
                  <div className="flex items-center space-x-2 text-gray-900">
                    <GlobeAltIcon className="h-5 w-5 text-gray-400" />
                    <a
                      href={profile.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary-600 hover:text-primary-700 hover:underline"
                    >
                      {profile.website}
                    </a>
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
                  className="block w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors bg-white resize-none"
                />
              ) : (
                <p className="text-gray-900">{profile.bio}</p>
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
              <span className="text-sm font-mono text-gray-600">{user?.sub ? user.sub.replace(/\D/g, '').slice(-6).padStart(6, '0') : '123456'}</span>
            </div>
            <div className="flex items-center justify-between py-3 border-b border-gray-100">
              <div>
                <p className="text-sm font-medium text-gray-900">Member Since</p>
                <p className="text-xs text-gray-500 mt-0.5">When you joined Lively</p>
              </div>
              <span className="text-sm text-gray-600">
                {user?.created_at
                  ? new Date(user.created_at).toLocaleDateString('en-US', {
                      month: 'long',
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
