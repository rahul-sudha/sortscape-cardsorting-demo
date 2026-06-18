'use client'

export default function ThankYouScreen() {
  return (
    <main className="min-h-screen bg-apryse-gray flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-10 w-full max-w-sm text-center">
        <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg
            className="w-7 h-7 text-green-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2.5}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-apryse-navy mb-2">
          Thank you for participating!
        </h1>
        <p className="text-sm text-gray-500">Your responses have been recorded.</p>
      </div>
    </main>
  )
}
