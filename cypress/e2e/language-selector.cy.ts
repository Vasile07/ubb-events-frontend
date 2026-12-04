describe("language selector", () => {
  const visit = (path: string, authenticated = false, language?: string) => {
    cy.visit(path, {
      onBeforeLoad(win) {
        win.localStorage.clear();
        if (language) win.localStorage.setItem("ubb-events-language", language);
        if (authenticated) {
          win.localStorage.setItem("token", "jwt");
          cy.stub(win, "fetch").callsFake((input) => {
            if (String(input).endsWith("/api/users/me")) {
              return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ id: 7, firstName: "Ada", lastName: "Lovelace", email: "ada@example.com", memberships: [] }) } as Response);
            }
            return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve([]) } as Response);
          });
        } else {
          cy.stub(win, "fetch").callsFake(() => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve([]) } as Response));
        }
      },
    });
  };

  it("shows four named languages and defaults to English on login and registration", () => {
    visit("/login");
    cy.get("[data-testid=language-selector]").should("contain.text", "EN").click();
    cy.get("[role=menuitem]").should("have.length", 4).each(($item) => cy.wrap($item).invoke("text").should("match", /(English|Romanian|Hungarian|German)/));
    cy.visit("/register");
    cy.get("[data-testid=language-selector]").should("contain.text", "EN");
  });

  it("renders before notifications in the authenticated shell", () => {
    visit("/events", true);
    cy.get("[data-testid=language-selector]").should("be.visible");
    cy.get("[data-testid=language-selector]").next("[data-testid=notification-button]").should("exist");
  });

  it("selects Romanian and persists it across navigation and reload", () => {
    visit("/events", true);
    cy.get("[data-testid=language-selector]").click();
    cy.get("[role=menuitem]").contains("Romanian").click();
    cy.get("[data-testid=language-selector]").should("contain.text", "RO");
    cy.window().its("localStorage.ubb-events-language").should("eq", "ro");
    cy.visit("/profile");
    cy.get("[data-testid=language-selector]").should("contain.text", "RO");
    cy.reload();
    cy.get("[data-testid=language-selector]").should("contain.text", "RO");
  });

  it("supports keyboard operation and rejects an invalid stored locale", () => {
    visit("/login", false, "invalid");
    cy.get("[data-testid=language-selector]").should("contain.text", "EN").find("button").first().focus().type("{enter}");
    cy.get("[role=menuitem]").first().should("have.focus");
    cy.get("[data-testid=language-selector]").type("{downarrow}{downarrow}{enter}");
    cy.get("[data-testid=language-selector]").should("contain.text", "HU");
    cy.get("[data-testid=language-selector]").find("button").first().type("{enter}");
    cy.get("[role=menuitem]").first().type("{esc}");
    cy.get("[role=menu]").should("not.exist");
  });
});
