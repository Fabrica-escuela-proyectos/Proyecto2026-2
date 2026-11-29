Feature: Booking history
  As a client
  I want to review my bookings and their status
  So that I know which appointments are still active

  Background:
    Given Laura offers the service "Masaje relajante" in her business
    And Carlos is a signed in client
    And he has a booking of "Masaje relajante" tomorrow at "09:00"
    And he has a booking of "Masaje relajante" tomorrow at "12:00" that he cancelled

  Scenario: A client checks his booking history
    When he opens his booking history
    Then he should see 2 bookings in his history

  Scenario Outline: A client filters his history by status
    When he shows only his <status> bookings
    Then every booking listed should be <status>

    Examples:
      | status    |
      | confirmed |
      | cancelled |
