import type { Metadata } from "next";
import { login } from "@/app/actions";
import { LoginForm } from "@/components/forms";

export const metadata: Metadata = { title: "Admin sign in", robots: { index: false, follow: false } };

export default function Login() {
  return (
    <>
      <h1>Admin sign in</h1>
      <LoginForm action={login} />
    </>
  );
}
