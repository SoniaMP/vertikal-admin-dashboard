// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { PaymentExemptCheckbox } from "../payment-exempt-checkbox";

// Radix measures the box to lay the hidden form input over it, and jsdom has
// no ResizeObserver. The hidden input is exactly what this file is checking.
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver ??= ResizeObserverStub as never;

function renderInForm(defaultChecked = false) {
  const { container } = render(
    <form>
      <PaymentExemptCheckbox defaultChecked={defaultChecked} />
    </form>,
  );
  const form = container.querySelector("form") as HTMLFormElement;
  return {
    box: screen.getByRole("checkbox"),
    submitted: () => new FormData(form).get("isPaymentExempt"),
  };
}

describe("PaymentExemptCheckbox", () => {
  // The actions read the field as "on"/absent, which only holds if the box
  // really posts a form value rather than living in React state alone.
  it("submits nothing while it is unticked", () => {
    const { submitted } = renderInForm();

    expect(submitted()).toBeNull();
  });

  it("submits 'on' once ticked", () => {
    const { box, submitted } = renderInForm();

    fireEvent.click(box);

    expect(submitted()).toBe("on");
  });

  it("starts ticked for a membership already waived", () => {
    const { submitted } = renderInForm(true);

    expect(submitted()).toBe("on");
  });
});
