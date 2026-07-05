import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { LoginForm } from "./login-form";

export default async function LoginPage() {
  const user = await getCurrentUser();

  if (user) {
    redirect("/dashboard");
  }

  return (
    <main className="min-h-screen bg-workspace">
      <div className="flex min-h-screen flex-col">
        <header className="flex h-14 items-center bg-admin-orange px-6 text-white shadow-sm">
          <div className="flex h-9 w-9 items-center justify-center rounded-md border-2 border-white font-bold">
            W
          </div>
          <span className="ml-3 text-sm font-semibold">
            Web Application Starter
          </span>
        </header>

        <section className="flex flex-1 items-center justify-center px-4 py-10">
          <div className="w-full max-w-sm rounded-md border border-panel-border bg-white p-6 shadow-sm">
            <div className="mb-6">
              <h1 className="text-2xl font-semibold text-foreground">
                Admin Login
              </h1>
              <p className="mt-1 text-sm text-muted">
                Sign in to manage users and application access.
              </p>
            </div>
            <LoginForm />
          </div>
        </section>
      </div>
    </main>
  );
}
