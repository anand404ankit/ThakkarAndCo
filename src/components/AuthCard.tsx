import { Logo } from "@/components/Logo";

export function AuthCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-xl border border-line bg-white p-8 shadow-sm">
        <Logo size={48} withTagline />
        <div className="mt-6">{children}</div>
      </div>
    </div>
  );
}
