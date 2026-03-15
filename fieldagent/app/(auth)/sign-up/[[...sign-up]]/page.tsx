import { SignUp } from '@clerk/nextjs'

export default function SignUpPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="text-center">
        <h1 className="mb-8 text-3xl font-bold text-gray-900">FieldAgent</h1>
        <p className="mb-6 text-gray-500">AI-powered business tools for service companies</p>
        <SignUp />
      </div>
    </main>
  )
}
