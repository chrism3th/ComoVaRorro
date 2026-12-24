import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { BotonMarcar } from "./boton-marcar";

test("un clic abre la ficha y dos seguidos marcan sin abrirla", () => {
  vi.useFakeTimers();
  const onDoble = vi.fn();
  render(
    <>
      <BotonMarcar ficha="algebra" onDoble={onDoble} className="">
        Álgebra
      </BotonMarcar>
      <div id="algebra" />
    </>,
  );
  const abrir = vi.fn();
  document.getElementById("algebra")!.togglePopover = abrir;
  const boton = screen.getByRole("button");

  fireEvent.click(boton);
  fireEvent.click(boton);
  vi.runAllTimers();
  expect(onDoble).toHaveBeenCalledOnce();
  expect(abrir).not.toHaveBeenCalled();

  fireEvent.click(boton);
  vi.runAllTimers();
  expect(onDoble).toHaveBeenCalledOnce();
  expect(abrir).toHaveBeenCalledOnce();
  vi.useRealTimers();
});
