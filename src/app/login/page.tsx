import Link from "next/link";
import { LoginForm } from "./login-form";

export default function LoginPage() {
  return (
    <main className="puntos grid flex-1 content-between gap-12 p-5 lg:grid-cols-2 lg:p-10">
      <h1 className="text-6xl leading-[0.95] tracking-tighter lg:text-8xl">
        Hola, Rorro. <span className="block text-white/60">¿Pasaste algo?</span>
      </h1>
      <div className="self-end rounded-3xl bg-white/8 p-6 lg:col-start-2 lg:p-10">
        <LoginForm />
      </div>
      <Link href="/" className="pill justify-self-start lg:row-start-2 lg:self-end">
        Volver al inicio
      </Link>
    </main>
  );
}
