import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ContactForm from "./ContactForm";

describe("ContactForm (post-bug-fix)", () => {
  it("blocks submission and shows errors when fields are empty", async () => {
    const onSubmit = jest.fn();
    render(<ContactForm onSubmit={onSubmit} />);
    await userEvent.click(screen.getByRole("button", { name: /send message/i }));
    expect(await screen.findByText(/please enter your name/i)).toBeInTheDocument();
    expect(screen.getByText(/please enter your email/i)).toBeInTheDocument();
    expect(screen.getByText(/please enter a message/i)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("validates email format", async () => {
    render(<ContactForm onSubmit={jest.fn()} />);
    const user = userEvent.setup();
    await user.type(screen.getByLabelText(/name/i), "Alice");
    await user.type(screen.getByLabelText(/email/i), "not-an-email");
    await user.type(screen.getByLabelText(/message/i), "Hello, this is a long enough message.");
    await user.click(screen.getByRole("button", { name: /send message/i }));
    expect(await screen.findByText(/valid email address/i)).toBeInTheDocument();
  });

  it("submits valid payload and shows success", async () => {
    const onSubmit = jest.fn().mockResolvedValue(undefined);
    render(<ContactForm onSubmit={onSubmit} />);
    const user = userEvent.setup();
    await user.type(screen.getByLabelText(/name/i), "Alice");
    await user.type(screen.getByLabelText(/email/i), "alice@example.com");
    await user.type(screen.getByLabelText(/message/i), "I have a question about your API.");
    await user.click(screen.getByRole("button", { name: /send message/i }));
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({
        name: "Alice",
        email: "alice@example.com",
        message: "I have a question about your API.",
      })
    );
    expect(await screen.findByRole("status")).toHaveTextContent(/your message has been sent/i);
  });

  it("catches server errors instead of crashing (the original bug)", async () => {
    const onSubmit = jest.fn().mockRejectedValue(new Error("Server error (500)"));
    render(<ContactForm onSubmit={onSubmit} />);
    const user = userEvent.setup();
    await user.type(screen.getByLabelText(/name/i), "Alice");
    await user.type(screen.getByLabelText(/email/i), "alice@example.com");
    await user.type(screen.getByLabelText(/message/i), "I have a question about your API.");
    await user.click(screen.getByRole("button", { name: /send message/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/server error \(500\)/i);
  });
});
