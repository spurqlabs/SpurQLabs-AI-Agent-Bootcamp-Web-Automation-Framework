@DMSM-ST-021 @Footer @Regression
Feature: Footer Content and Layout
  As a visitor
  I want to see contact/address info in the footer on every page
  So that I can reach the company without hunting for a contact page

  @DMSM-TC-001 @Footer @HappyPath @AC-1
  Scenario: Automated - DMSM-TC-001: Verify footer renders correctly on the Home page
    Given User navigates to "/index.html" page
    When User scrolls to "preFooterContainer" element
    Then User should see "aboutUsHeading" element
    And User should see "getInTouchHeading" element
    And User should see "brandHeading" element
    And User should see "addressText" element containing "2390 El Camino Real"
    And User should see "phoneText" element containing "+440 123456"
    And User should see "emailText" element containing "demo@blazemeter.com"

  @DMSM-TC-002 @Footer @HappyPath @AC-1
  Scenario: Automated - DMSM-TC-002: Verify footer renders correctly on the Product Detail page
    Given User navigates to "/prod.html?idp_=1" page
    When User scrolls to "preFooterContainer" element
    Then User should see "aboutUsHeading" element
    And User should see "getInTouchHeading" element
    And User should see "brandHeading" element
    And User should see "aboutUsText" element containing "We believe performance needs to be validated at every stage of the software development cycle and our open source compatible, massively scalable platform makes that a reality."

  @DMSM-TC-003 @Footer @HappyPath @AC-1
  Scenario: Automated - DMSM-TC-003: Verify footer renders correctly on the Cart page
    Given User navigates to "/cart.html" page
    When User scrolls to "preFooterContainer" element
    Then User should see "aboutUsHeading" element
    And User should see "getInTouchHeading" element
    And User should see "brandHeading" element containing "PRODUCT STORE"

  @DMSM-TC-004 @Footer @Negative @EDGE-1
  Scenario: Automated - DMSM-TC-004: Verify footer content is identical in text and order across Home, PDP, and Cart pages
    Given User navigates to "/index.html" page
    When User captures the footer content and structure as a baseline
    Then the footer baseline should be captured successfully
    When User navigates to "/prod.html?idp_=1" page
    Then the footer content should match the captured baseline
    When User navigates to "/cart.html" page
    Then the footer content should match the captured baseline
    And User should see "copyrightText" element containing "Copyright © Product Store"

  @DMSM-TC-005 @Footer @HappyPath @AC-1
  Scenario: Automated - DMSM-TC-005: Verify the About Us blurb text matches the exact specified copy
    Given User navigates to "/index.html" page
    When User scrolls to "preFooterContainer" element
    Then User should see "aboutUsText" element containing "We believe performance needs to be validated at every stage of the software development cycle and our open source compatible, massively scalable platform makes that a reality."

  @DMSM-TC-006 @Footer @HappyPath @AC-1
  Scenario: Automated - DMSM-TC-006: Verify the Get in Touch column displays address, phone, and email in the correct order
    Given User navigates to "/index.html" page
    When User scrolls to "preFooterContainer" element
    Then User should see "addressText" element containing "Address: 2390 El Camino Real"
    And User should see "phoneText" element containing "Phone: +440 123456"
    And User should see "emailText" element containing "Email: demo@blazemeter.com"
    And "phoneText" element should appear after "addressText" element
    And "emailText" element should appear after "phoneText" element

  @DMSM-TC-007 @Footer @StateTransition @AC-2
  Scenario: Automated - DMSM-TC-007: Verify the copyright footer's layout position follows the pre-footer on every page
    Given User navigates to "/index.html" page
    When User scrolls to "footerContainer" element
    Then User should see "preFooterContainer" element
    And User should see "footerContainer" element
    And "footerContainer" element should appear after "preFooterContainer" element
    When User navigates to "/prod.html?idp_=1" page
    And User scrolls to "footerContainer" element
    Then User should see "preFooterContainer" element
    And User should see "footerContainer" element
    And "footerContainer" element should appear after "preFooterContainer" element
    When User navigates to "/cart.html" page
    And User scrolls to "footerContainer" element
    Then User should see "preFooterContainer" element
    And User should see "footerContainer" element
    And "footerContainer" element should appear after "preFooterContainer" element

  @DMSM-TC-008 @Footer @HappyPath @UI-Note
  Scenario: Automated - DMSM-TC-008: Verify footer content is visible immediately on page load with no loading delay
    Given User navigates to "/index.html" page
    Then User should see "preFooterContainer" element immediately
    And User should see "footerContainer" element immediately

  @DMSM-TC-009 @Footer @StateTransition @AC-1
  Scenario: Automated - DMSM-TC-009: Verify footer renders correctly when reached via in-app navigation
    Given User navigates to "/index.html" page
    When User clicks on "cartNavLink" link
    Then User should see "preFooterContainer" element
    And User should see "addressText" element containing "2390 El Camino Real"
    And User should see "phoneText" element containing "+440 123456"
    And User should see "emailText" element containing "demo@blazemeter.com"
    And User should see "copyrightText" element containing "Copyright © Product Store"

  @DMSM-TC-010 @Footer @StateTransition @AC-1
  Scenario: Automated - DMSM-TC-010: Verify footer content remains unchanged while navigating back and forth between pages
    Given User navigates to "/index.html" page
    When User captures the footer content and structure as a baseline
    Then the footer baseline should be captured successfully
    When User navigates to "/prod.html?idp_=1" page
    Then the footer content should match the captured baseline
    When User navigates to "/cart.html" page
    Then the footer content should match the captured baseline
    When User navigates to "/index.html" page
    Then the footer content should match the captured baseline

  @DMSM-TC-011 @Footer @Negative @EDGE-1
  Scenario: Automated - DMSM-TC-011: Verify footer structural formatting is consistent across pages
    Given User navigates to "/index.html" page
    When User captures the footer content and structure as a baseline
    Then the footer baseline should be captured successfully
    When User navigates to "/prod.html?idp_=1" page
    Then the footer structure should match the captured baseline
    When User navigates to "/cart.html" page
    Then the footer structure should match the captured baseline
