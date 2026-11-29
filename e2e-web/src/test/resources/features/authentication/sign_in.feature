Feature: Sign in
  As a registered user
  I want to sign in with my email and password
  So that I can reach the sections of my role

  Scenario: A registered client signs in successfully
    Given Carlos has a client account
    When he signs in with his credentials
    Then he should see his name and the role "Cliente" in the header

  Scenario Outline: A sign in attempt with invalid credentials is rejected
    Given Carlos has a client account
    When he signs in with <credentials>
    Then he should be told that the email or password is incorrect
    And he should stay on the login page

    Examples:
      | credentials           |
      | a wrong password      |
      | an unregistered email |
