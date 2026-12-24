import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import Home from "@/app/page";

test("muestra el título", () => {
  render(<Home />);
  expect(
    screen.getByRole("heading", { level: 1, name: "ComoVaRorro" }),
  ).toBeDefined();
});
