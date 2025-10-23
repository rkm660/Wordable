import { useAuth0 } from '@auth0/auth0-react'
import { EnvelopeIcon } from '@heroicons/react/24/outline'

export default function EmailVerificationPrompt() {
  const { user } = useAuth0()

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
          <EnvelopeIcon className="h-6 w-6 text-blue-600" aria-hidden="true" />
        </div>
        <h2 className="mt-6 text-center text-2xl font-bold leading-9 tracking-tight text-gray-900">
          Verify your email
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          Please check your email ({user?.email}) for a verification link.
        </p>
      </div>

      <div className="mt-8 mx-auto w-full max-w-md">
        <div className="bg-white px-6 py-8 shadow sm:rounded-lg sm:px-10">
          <div className="text-sm text-gray-700">
            <p className="mb-4">
              To access Swirl, you need to verify your email address. We've sent you a verification email.
            </p>
            <p className="mb-6">
              Please check your spam folder if you don't see the email in your inbox.
            </p>
          </div>

          <p className="text-center text-sm text-gray-600">
            Need help? Contact us at{' '}
            <a href="mailto:support@useswirl.com" className="font-semibold text-blue-600 hover:text-blue-500">
              support@useswirl.com
            </a>
          </p>
        </div>
      </div>
    </div>
  )
} 