Feature: Access according to the role
  As the platform owner
  I want each user to reach only the sections of their role
  So that clients cannot manage businesses and providers cannot act as clients

  Scenario Outline: A user only reaches the sections of their role
    Given <user> is a signed in <role>
    When <user> tries to open the "<section>" section
    Then <user> should end up on the "<landing>"

    Examples:
      | user   | role     | section           | landing        |
      | Carlos | client   | provider services | client home    |
      | Laura  | provider | client bookings   | provider panel |

  Scenario: A visitor without a session is sent to the login page
    Given Carlos is a visitor without a session
    When Carlos tries to open the "client bookings" section
    Then Carlos should end up on the "login page"
