Feature: Account registration
  As a person who wants to use the booking platform
  I want to create my own account
  So that I can book services or manage the agenda of my business

  Scenario Outline: A new <role> registers and signs in with the new account
    Given Carlos is a visitor who wants a <role> account
    When he registers his account
    Then he should be told that the account was created
    When he signs in with his credentials
    Then he should see his name and the role "<role label>" in the header

    Examples:
      | role     | role label |
      | client   | Cliente    |
      | provider | Proveedor  |
