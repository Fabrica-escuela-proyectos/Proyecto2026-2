Feature: Opening hours of the resources
  As a provider
  I want to define when each resource of my business serves
  So that clients can only book inside those hours

  Scenario: A provider defines the opening hours of a new resource
    Given Laura is a signed in provider
    When she registers the resource "Consultorio 1"
    And she opens it from "09:00" to "18:00" from Monday to Friday
    And she reviews the resource again later
    Then the opening hours of Monday should be "09:00-18:00"
    And Saturday should remain closed
