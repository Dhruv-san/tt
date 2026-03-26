import { AuthForm } from "@/components/auth/auth-form";

export default function RegisterPage() {
  return (
    <div className="flex h-screen w-full items-center justify-center p-6 bg-slate-50">
      <AuthForm type="register" />
    </div>
  );
}
