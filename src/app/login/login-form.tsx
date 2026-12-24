"use client";

import { useActionState, useState } from "react";
import { login } from "./actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, null);
  const [visible, setVisible] = useState(false);

  return (
    <form action={action} className="flex w-full flex-col gap-5">
      <label className="flex flex-col gap-2">
        Usuario
        <input
          name="username"
          defaultValue={state?.username}
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
          className="campo"
        />
      </label>
      <div className="flex flex-col gap-2">
        <label htmlFor="password">Contraseña</label>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={visible ? "text" : "password"}
            autoComplete="current-password"
            required
            className="campo w-full pr-24"
          />
          <button
            type="button"
            onClick={() => setVisible(!visible)}
            aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
            className="absolute inset-y-0 right-0 cursor-pointer rounded-full px-4 opacity-80 hover:opacity-100"
          >
            {visible ? "Ocultar" : "Mostrar"}
          </button>
        </div>
      </div>
      <p
        role="alert"
        className="min-h-5 text-[#ff8a5c]"
      >
        {!pending && state?.error}
      </p>
      <button
        disabled={pending}
        className="pill pill-accent h-13 justify-center"
      >
        {pending ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
