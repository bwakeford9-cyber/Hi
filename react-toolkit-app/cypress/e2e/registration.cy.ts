/// <reference types="cypress" />

describe("User registration flow", () => {
  beforeEach(() => {
    cy.visit("/");
    cy.window().then((win) => win.localStorage.clear());
    cy.visit("/");
  });

  it("registers a new user end-to-end", () => {
    cy.get('[data-testid="tab-register"]').click();
    cy.contains("Create your account");

    cy.get('input[name="name"]').type("Alice Anderson");
    cy.get('input[name="email"]').type(`alice+${Date.now()}@example.com`);
    cy.get('input[name="password"]').type("secret123");
    cy.contains("button", /create account/i).click();

    cy.get('[data-testid="welcome"]').should("contain", "Welcome, Alice Anderson");
    cy.contains("button", /log out/i).click();
    cy.contains(/create your account/i).should("exist");
  });

  it("blocks duplicate registration", () => {
    cy.get('[data-testid="tab-register"]').click();
    cy.get('input[name="name"]').type("Demo User");
    cy.get('input[name="email"]').type("demo@example.com");
    cy.get('input[name="password"]').type("demo123");
    cy.contains("button", /create account/i).click();
    cy.get('[role="alert"]').should("contain", "already registered");
  });
});
