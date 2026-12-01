@DMSM-ST-019 @Contact @Regression
Feature: Contact Form
  As a visitor
  I want to send a message with my contact details
  So that the store can get back to me

  Background:
    Given User navigates to Demoblaze application

  @DMSM-TC-023 @Contact @HappyPath @AC-1
  Scenario: Automated - DMSM-TC-023: Verify the Contact modal opens with the required fields
    When User clicks on "contactNavLink" link
    Then User should see "modalTitle" element
    And User should see "emailInput" element
    And User should see "nameInput" element
    And User should see "messageInput" element

  @DMSM-TC-024 @Contact @HappyPath @AC-2
  Scenario: Automated - DMSM-TC-024: Verify sending a message with all fields fully populated succeeds
    When User clicks on "contactNavLink" link
    And User enters "emailInput" field value
    And User enters "nameInput" field value
    And User enters "messageInput" field value
    And User clicks on "sendMessageButton" button
    Then User should see alert with "successMessage" message

  @DMSM-TC-025 @Contact @Negative @EDGE-1 @AC-2
  Scenario: Automated - DMSM-TC-025: Verify sending a message with all fields left empty still succeeds
    When User clicks on "contactNavLink" link
    And User clicks on "sendMessageButton" button
    Then User should see alert with "successMessage" message

  @DMSM-TC-026 @Contact @Negative @AC-2
  Scenario: Automated - DMSM-TC-026: Verify sending a message with only some fields populated succeeds
    When User clicks on "contactNavLink" link
    And User enters "emailInput" field value
    And User clicks on "sendMessageButton" button
    Then User should see alert with "successMessage" message
    And "nameInput" field should be empty
    And "messageInput" field should be empty

  @DMSM-TC-027 @Contact @Boundary @AC-2
  Scenario: Automated - DMSM-TC-027: Verify submission with a very long Message value succeeds
    When User clicks on "contactNavLink" link
    And User enters "messageInput" field value
    And User clicks on "sendMessageButton" button
    Then User should see alert with "successMessage" message

  @DMSM-TC-028 @Contact @Negative @AC-2
  Scenario: Automated - DMSM-TC-028: Verify submission with an invalid-format Contact Email value still succeeds
    When User clicks on "contactNavLink" link
    And User enters "emailInput" field value
    And User clicks on "sendMessageButton" button
    Then User should see alert with "successMessage" message

  @DMSM-TC-029 @Contact @Negative @AC-2
  Scenario: Automated - DMSM-TC-029: Verify submission with special characters and HTML-like content succeeds safely
    When User clicks on "contactNavLink" link
    And User enters "messageInput" field value
    And User clicks on "sendMessageButton" button
    Then User should see alert with "successMessage" message
    And "contactModal" element should not be visible

  @DMSM-TC-030 @Contact @StateTransition @UI-Note
  Scenario: Automated - DMSM-TC-030: Verify closing the modal without submitting discards entered values
    When User clicks on "contactNavLink" link
    And User enters "emailInput" field value
    And User enters "nameInput" field value
    And User enters "messageInput" field value
    And User clicks on "closeFooterButton" button
    Then "contactModal" element should not be visible
    And no alert should have been shown

  @DMSM-TC-031 @Contact @StateTransition @UI-Note
  Scenario: Automated - DMSM-TC-031: Verify reopening the Contact modal starts with empty fields
    When User clicks on "contactNavLink" link
    And User enters "emailInput" field value
    And User enters "nameInput" field value
    And User enters "messageInput" field value
    And User clicks on "closeFooterButton" button
    When User clicks on "contactNavLink" link
    Then "emailInput" field should be empty
    And "nameInput" field should be empty
    And "messageInput" field should be empty

  @DMSM-TC-032 @Contact @HappyPath @AC-3
  Scenario: Automated - DMSM-TC-032: Verify no confirmation screen or message history is shown after sending
    When User clicks on "contactNavLink" link
    And User enters "emailInput" field value
    And User enters "nameInput" field value
    And User enters "messageInput" field value
    And User clicks on "sendMessageButton" button
    Then User should see alert with "successMessage" message
    And "contactModal" element should not be visible

  @DMSM-TC-033 @Contact @Negative @AC-2
  Scenario: Automated - DMSM-TC-033: Verify rapid double-clicking Send message does not produce duplicate alerts
    When User clicks on "contactNavLink" link
    And User enters "emailInput" field value
    And User enters "nameInput" field value
    And User enters "messageInput" field value
    And User double-clicks on "sendMessageButton" button
    Then exactly one alert with "Thanks for the message!!" message should have been shown

  @DMSM-TC-034 @Contact @Negative @AC-2
  Scenario: Automated - DMSM-TC-034: Verify submission with whitespace-only values in all fields succeeds
    When User clicks on "contactNavLink" link
    And User enters "emailInput" field value
    And User enters "nameInput" field value
    And User enters "messageInput" field value
    And User clicks on "sendMessageButton" button
    Then User should see alert with "successMessage" message
