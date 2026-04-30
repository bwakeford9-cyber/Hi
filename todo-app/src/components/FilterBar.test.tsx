import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import FilterBar from "./FilterBar";

describe("FilterBar", () => {
  it("shows pluralised remaining count and disables clear when none completed", () => {
    render(
      <FilterBar
        filter="all"
        setFilter={() => {}}
        remaining={3}
        hasCompleted={false}
        onClearCompleted={() => {}}
      />
    );
    expect(screen.getByText(/3 items left/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /clear completed/i })).toBeDisabled();
  });

  it("invokes setFilter with the chosen value", async () => {
    const setFilter = vi.fn();
    render(
      <FilterBar
        filter="all"
        setFilter={setFilter}
        remaining={1}
        hasCompleted
        onClearCompleted={() => {}}
      />
    );
    await userEvent.setup().click(screen.getByRole("button", { name: "Active" }));
    expect(setFilter).toHaveBeenCalledWith("active");
  });
});
