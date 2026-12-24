import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { LoginForm } from "@/app/login/login-form";

test("muestra y oculta la contraseña", () => {
  render(<LoginForm />);
  const input = screen.getByLabelText("Contraseña") as HTMLInputElement;
  expect(input.type).toBe("password");
  fireEvent.click(screen.getByRole("button", { name: "Mostrar contraseña" }));
  expect(input.type).toBe("text");
});
