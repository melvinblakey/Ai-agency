import { SignIn } from '@clerk/nextjs'

export default function SignInPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="text-center">
        <h1 className="mb-8 text-3xl font-bold text-gray-900">FieldAgent</h1>
        <SignIn />
      </div>
    </main>
  )
}
