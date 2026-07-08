@auth
Feature: Authentication
  As a Conduit user
  I want to register and sign in
  So that I can access authenticated features

  Background:
    Given a registered user exists

  @api @smoke
  Scenario: Successful login returns an auth token
    When the user logs in with valid credentials via the API
    Then the API responds with a success status
    And the response contains a user token

  @api
  Scenario: Trying to login with an incorrect password is rejected
    When the user logs in with an incorrect password via the API
    Then the API rejects the login with an error status
    And the response contains an error message

  @api
  Scenario Outline: Login is rejected for invalid input in the field
    When the user attempts to log in with email "<email>" and password "<password>" via the API
    Then the API rejects the login with an error status

    Examples:
      | email             | password     |
      | ghost@example.com | Password123! |
      |                   | Password123! |
      | ghost@example.com |              |

  @ui @smoke
  Scenario: Valid login shows the user is authenticated 
    When the user logs in with valid credentials through the UI
    Then the header displays the user's username

  @ui
  Scenario: Invalid login shows an error message
    When the user logs in with an incorrect password through the UI
    Then an error message is displayed
