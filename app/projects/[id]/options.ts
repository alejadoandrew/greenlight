// These lists must match the check constraints on the test_cases table
export const PRIORITIES = ["low", "medium", "high", "critical"];
export const TEST_TYPES = ["functional", "regression", "smoke", "integration", "api", "uat", "other"];

// "archived" is left out on purpose: only the delete button sets it
export const EDITABLE_STATUSES = ["draft", "ready"];