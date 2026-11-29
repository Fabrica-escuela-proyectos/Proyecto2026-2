Feature: Complete flow of a client
  As a client
  I want to go from creating my account to managing my own bookings
  So that I can book services without calling the business

  Scenario: A client registers, books a service, cancels it and the time slot is free again
    Given Laura offers the service "Odontologia general" in her business
    When Carlos registers a client account and signs in
    And he books "Odontologia general" tomorrow at "14:00"
    And he opens his booking history
    Then that booking should be listed as confirmed
    When he cancels that booking from his history
    Then that booking should be listed as cancelled
    When he checks the availability of "Odontologia general" for tomorrow
    Then the time slot "14:00" should be offered again
