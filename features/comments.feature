@comments
Feature: Article comments
  As a Conduit user
  I want to comment on articles
  So that I can take part in the discussion

  Background:
    Given an authenticated user
    And an article to comment on exists

  @api @smoke @flaky
  Scenario: Adding a comment to an article returns the created comment
    When the user adds a comment to the article via the API
    Then the API responds with a success status
    And the created comment contains the submitted body

  @api @flaky
  Scenario: Comments on an article can be listed
    Given the user has added a comment to the article
    When the user requests the article's comments via the API
    Then the API responds with a success status
    And the submitted comment appears in the list

  @api @flaky
  Scenario: The author can delete their own comment
    Given the user has added a comment to the article
    When the user deletes that comment via the API
    Then the API responds with a success status
    And the comment no longer appears in the article's comments

  @api
  Scenario: Adding a comment without authentication is rejected
    When an unauthenticated request tries to comment on the article via the API
    Then the API responds with an unauthorized status
    But the article's comment list remains unchanged
