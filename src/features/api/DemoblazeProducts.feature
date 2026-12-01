@Api @Products
Feature: Demoblaze Products API
  As a QA engineer
  I want to validate the product catalogue endpoints
  So that the storefront always receives correct product data

  Background:
    Given User has a configured API client for "Demoblaze"

  @Smoke @Regression
  Scenario: Get all products returns the full catalogue
    When User sends a request to the "entries" endpoint
    Then the response status code should be "expectedStatusCode"
    And the response field "Items" should be a non-empty list
    And the response time should be below "maxResponseTimeMs" ms
    And the response body should match this JSON schema:
      """
      {
        "type": "object",
        "required": ["Items"],
        "properties": {
          "Items": {
            "type": "array",
            "items": {
              "type": "object",
              "required": ["id", "title", "price", "cat", "desc", "img"],
              "properties": {
                "id": { "type": "integer" },
                "title": { "type": "string" },
                "price": { "type": "number" },
                "cat": { "type": "string", "enum": ["phone", "notebook", "monitor"] },
                "desc": { "type": "string" },
                "img": { "type": "string" }
              }
            }
          }
        }
      }
      """

  @Regression
  Scenario: Filter products by the phone category
    When User sends a request to the "bycat" endpoint with the "requestBody" request body from test data
    Then the response status code should be "expectedStatusCode"
    And every item in the response list "Items" should have field "cat" equal to "expectedCategory"

  @Regression
  Scenario: Filter products by the monitor category
    When User sends a request to the "bycat" endpoint with the "requestBody" request body from test data
    Then the response status code should be "expectedStatusCode"
    And every item in the response list "Items" should have field "cat" equal to "expectedCategory"

  @Regression @Negative
  Scenario: Filter products by an unknown category returns an empty list
    When User sends a request to the "bycat" endpoint with the "requestBody" request body from test data
    Then the response status code should be "expectedStatusCode"
    And the response field "Items" should be an empty list

  @Smoke @Regression
  Scenario: View a single product returns its details
    When User sends a request to the "view" endpoint with the "requestBody" request body from test data
    Then the response status code should be "expectedStatusCode"
    And the response field "title" should equal "expectedTitle"
    And the response field "price" should equal "expectedPrice"
    And the response field "cat" should equal "expectedCategory"

  @Regression @Negative
  Scenario: View a product that does not exist returns an error message
    When User sends a request to the "view" endpoint with the "requestBody" request body from test data
    Then the response status code should be "expectedStatusCode"
    And the response field "errorMessage" should equal "expectedErrorMessage"
