Feature: Complete flow of an administrator
  As an administrator
  I want to protect my account, supervise the platform and manage the roles
  So that the platform is used safely

  Scenario: An administrator enables two-step verification, checks the platform and changes a role
    Given Laura offers the service "Terapia fisica" in her business
    And Carlos has a client account
    And Andrea has a new administrator account
    When Andrea signs in for the first time
    And she enables two-step verification with her authenticator app
    And she signs in with her password and a verification code
    Then she should see the platform summary with at least 1 active business
    When she changes the role of Carlos to "Proveedor" confirming with a verification code
    Then the role shown for Carlos should be "Proveedor"
