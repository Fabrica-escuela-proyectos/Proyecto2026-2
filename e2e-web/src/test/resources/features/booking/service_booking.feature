Feature: Service booking
  As a client
  I want to book and cancel services
  So that I can manage my appointments without calling the business

  Background:
    Given Laura offers the service "Limpieza dental" in her business
    And Carlos is a signed in client

  Scenario: A client books an available time slot
    When he books "Limpieza dental" tomorrow at "10:00"
    And he opens his booking history
    Then that booking should be listed as confirmed

  Scenario: A time slot that is already booked is no longer offered
    Given another client already booked "Limpieza dental" tomorrow at "10:00"
    When he checks the availability of "Limpieza dental" for tomorrow
    Then the time slot "10:00" should not be offered

  Scenario: A client cancels a booking
    Given he has a booking of "Limpieza dental" tomorrow at "11:00"
    When he cancels that booking
    Then that booking should appear in his history as cancelled
