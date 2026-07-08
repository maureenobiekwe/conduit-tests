@articles
Feature: Articles
  As a Conduit user
  I want to create and browse articles
  So that I can publish and share the content with other users

  Background:
    Given an authenticated user

  @api @smoke
  Scenario: Creating an article and it should return the article created
    When the user creates an article via the API
    Then the API responds with a success status
    And the created article has a title and a slug

  @api
  Scenario: Creating an article without authentication is rejected
    When an unauthenticated request tries to create an article via the API
    Then the API responds with an unauthorized status

  @api
  Scenario Outline: Listing articles follows the pagination limit
    When the user requests articles with limit <limit> and offset <offset> via the API
    Then the API responds with a success status
    And no more than <limit> articles are returned

    Examples:
      | limit | offset |
      | 5     | 0      |
      | 10    | 0      |
      | 3     | 3      |

  @ui
  Scenario: An article created by the author appears in his profile
    Given the user has created an article via the API
    When the user views their profile in the UI
    Then the article title appears in the article list
