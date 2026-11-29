Feature: Services and availability
  As a client
  I want to see the services of a business and their free time slots
  So that I can choose when to book

  Background:
    Given Laura offers the service "Consulta general" in her business
    And Carlos is a signed in client

  Scenario: A client sees the services offered by a business
    When he visits the business from the catalog
    Then he should see the service "Consulta general" lasting "1 h"

  Scenario: A client checks the availability of a service
    When he checks the availability of "Consulta general" for tomorrow
    Then he should be offered the time slots from "08:00" to "16:00"
