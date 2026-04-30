import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TodoInput from "./TodoInput";

describe("TodoInput", () => {
  it("disables Add button when input is empty", () => {
    render(<TodoInput onAdd={() => {}} />);
    expect(screen.getByRole("button", { name: /add/i })).toBeDisabled();
  });

  it("calls onAdd with trimmed value and clears the input", async () => {
    const onAdd = vi.fn();
    render(<TodoInput onAdd={onAdd} />);
    const user = userEvent.setup();
    const input = screen.getByLabelText(/new todo/i);
    await user.type(input, "  hello world  ");
    await user.click(screen.getByRole("button", { name: /add/i }));
    expect(onAdd).toHaveBeenCalledWith("hello world");
    expect(input).toHaveValue("");
  });

  it("does not submit empty/whitespace-only input on Enter", async () => {
    const onAdd = vi.fn();
    render(<TodoInput onAdd={onAdd} />);
    const user = userEvent.setup();
    const input = screen.getByLabelText(/new todo/i);
    await user.type(input, "   {Enter}");
    expect(onAdd).not.toHaveBeenCalled();
  });
});
