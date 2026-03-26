
import { signIn } from "@/auth";

export default function SignInPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100">
      <div className="w-full max-w-sm rounded-lg bg-white p-6 shadow-md text-center">
        <h1 className="mb-4 text-2xl font-bold text-gray-900">Sign In</h1>
        <p className="mb-6 text-gray-600">
          Please sign in to access the admin dashboard.
        </p>
        <form
          action={async () => {
            "use server";
            await signIn("google", { redirectTo: "/admin" }); // User will hit middleware -> then OTP
          }}
        >
          <button
            type="submit"
            className="w-full rounded bg-blue-600 px-4 py-2 font-bold text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
          >
            Sign in with Google
          </button>
        </form>
      </div>
    </div>
  );
}
