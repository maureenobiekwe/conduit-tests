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

  @ui @smoke @flaky
  Scenario: Valid login shows the user is authenticated
    When the user logs in with valid credentials through the UI
    Then the header displays the user's username

  @ui
  Scenario: Invalid login shows an error message
    When the user logs in with an incorrect password through the UI
    Then an error message is displayed

  @api @smoke
  Scenario: Retrieving the current user with a valid token succeeds
    Given the user is authenticated
    When the user requests the current account via the API
    Then the API responds with a success status
    And the returned account email matches the registered user

  @api
  Scenario: Retrieving the current user without a token is rejected
    When an unauthenticated request asks for the current account via the API
    Then the API responds with an unauthorized status

  @api
  Scenario: Updating account settings persists the change
    Given the user is authenticated
    When the user updates the account bio via the API
    Then the API responds with a success status
    And the returned account reflects the new bio

  # -- new: registration validation --
  @api
  Scenario: Registering with an already-used email is NOT rejected (FINDING)
    # FINDING: the reference spec expects a validation error for a duplicate email,
    # but this deployment accepts it and returns a success status. This test
    # documents the actual behaviour; the gap is raised in the report.
    When the user registers again with the same email via the API
    Then the API does not reject the duplicate email

  @api
  Scenario Outline: Registration rejects missing required fields
    When the user registers with username "<username>", email "<email>" and password "<password>" via the API
    Then the API responds with a validation error

    Examples:
      | username | email           | password     |
      |          | new@example.com | Password123! |
      | newuser  |                 | Password123! |
      | newuser  | new@example.com |              |

  @api
  Scenario: Registration accepts a valid-format email at a non-existent domain
    # FINDING: the API performs no DNS/MX check, so a syntactically valid
    # address at an unresolvable (or disposable) domain registers successfully.
    # This test documents the real behaviour; the gap is raised in the test
    When the user registers with a valid-format email at a non-existent domain via the API
    Then the API responds with a success status
    And the new account can immediately sign in
