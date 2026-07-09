@profile
Feature: Profiles and following
  As a Conduit user
  I want to follow and unfollow other users
  So that I can choose the content I want to see

  Background:
    Given an authenticated user
    And another user to follow exists

  @api @smoke
  Scenario: Following a user sets the following button to true
    When the user follows the other user via the API
    Then the API responds with a success status
    And the other user's profile shows a following state of true

  @api
  Scenario: Unfollowing a user should reverse the following state
    Given the user is following the other user
    When the user unfollows the other user via the API
    Then the other user's profile shows a following state of false

  @api
  Scenario: Following without authentication is rejected
    When an unauthenticated request tries to follow the other user via the API
    Then the API responds with an unauthorized status

  @ui
  Scenario: Following a user from their profile updates the button
    When the user opens the other user's profile in the UI
    And the user follows the other user in the UI
    Then the follow button reflects the following state

  @api @smoke
  Scenario: Any user's public profile can be retrieved
    When the user requests the other user's profile via the API
    Then the API responds with a success status
    And the profile contains the other user's username

  @api
  Scenario: Requesting a non-existent profile is rejected
    # NOTE: confirm status on the live app (reference returns 404).
    When the user requests a profile for an unknown username via the API
    Then the API responds with a not found status

  @api @flaky
  Scenario: Unfollowing a user who is not followed is a no-op
    # idempotency: unfollowing when not currently following must not error
    Given the user is not following the other user
    When the user unfollows the other user via the API
    Then the API responds with a success status
    And the other user's profile shows a following state of false
