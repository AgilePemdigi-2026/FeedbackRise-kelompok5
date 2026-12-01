@history
Feature: View analysis history
  As a signed-in FeedbackRise user
  I want to view, search, and reopen saved analyses
  So that I can review earlier recommendations

  Scenario: Open a saved analysis from History
    Given two saved analyses are available
    When the user opens History from the navigation
    Then History shows the total count "2 analyses in total"
    And History shows "microsoft/vscode"
    And History shows "laravel/framework"
    When the user opens the result for "laravel/framework"
    Then the selected analysis appears on "/analysis"
    And the result includes the recommendation for "laravel/framework"

  Scenario: Search saved analyses by keyword
    Given two saved analyses are available
    When the user opens History from the navigation
    Then History shows "microsoft/vscode"
    And History shows "laravel/framework"
    When the user searches History for "vscode"
    Then History shows "microsoft/vscode"
    And History hides "laravel/framework"
    When the user opens the result for "microsoft/vscode"
    Then the selected analysis appears on "/analysis"
    And the result includes the recommendation for "microsoft/vscode"

  Scenario: Search returns no matching analyses
    Given two saved analyses are available
    When the user opens History from the navigation
    And the user searches History for "nonexistent-repo"
    Then History shows the empty search message "Tidak ada analisis yang cocok dengan pencarian Anda."

  Scenario: Show empty state when user has no saved analyses
    Given no saved analyses are available
    When the user opens History from the navigation
    Then History shows the total count "0 analyses in total"
    And History shows the empty state message "Belum ada analisis."

  Scenario: Show an error when History cannot be loaded
    Given the history service cannot load saved analyses
    When the user opens History from the navigation
    Then History shows the load error "History request failed"
    And the user stays on "/history"

  @guest
  Scenario: Redirect unauthenticated user to Login when opening History
    Given the user is not signed in
    When the user navigates directly to "/history"
    Then the unauthenticated user is redirected to "/login"
