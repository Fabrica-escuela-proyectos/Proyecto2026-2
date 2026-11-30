Feature: Complete flow of a provider
  As a provider
  I want to set up my business and manage the bookings it receives
  So that my agenda and my reports reflect what really happens

  Scenario: A provider sets up the business, receives a booking, cancels it and sees it in the reports
    When Laura registers her business and signs in
    And she registers the resource "Consultorio 1" open every day from "08:00" to "17:00"
    And she creates the service "Valoracion inicial" of 60 minutes for 40000 pesos assigned to that resource
    And she signs out
    And Carlos registers a client account and signs in
    And he finds her business in the catalog and books "Valoracion inicial" tomorrow at "09:00"
    And he signs out
    And Laura signs in again
    And she opens her agenda
    Then the booking of Carlos should appear in her agenda as confirmed
    When she cancels that booking giving the reason "El profesional tiene una urgencia"
    Then that booking should appear in her agenda as cancelled
    When she checks the reports from today to tomorrow
    Then she should see 1 cancelled booking in the report
