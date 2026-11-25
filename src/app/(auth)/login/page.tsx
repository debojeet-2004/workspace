
import GoogleAuthButton from "../_components/googleAuthButton";

export default function LoginPage() {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="flex items-center justify-center p-6 md:p-10">
        <div className="mx-auto flex min-w-[40%] flex-col gap-6">
          <div className="flex flex-col items-center gap-2 text-center">
            <h1 className="text-2xl font-bold">Welcome</h1>
            <p className="text-muted-foreground text-sm">
              Sign in or create your account with Google.
            </p>
          </div>
          <GoogleAuthButton />
        </div>
      </div>
      <div className="bg-muted relative hidden lg:block" />
    </div>
  );
}
