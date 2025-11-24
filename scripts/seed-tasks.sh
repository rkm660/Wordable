#!/bin/bash

# Script to seed mock tasks from Tasks.tsx into the database
# Usage: ./scripts/seed-tasks.sh <AUTH0_TOKEN> [PROJECT_ID]

API_BASE_URL="${API_BASE_URL:-https://lively-api-staging.fly.dev}"
AUTH_TOKEN="${1:-${AUTH0_TOKEN}}"
PROJECT_ID="${2:-19}"
TRELLO_BOARD_ID="trello_board_123"

if [ -z "$AUTH_TOKEN" ]; then
  echo "Error: AUTH0_TOKEN is required"
  echo "Usage: ./scripts/seed-tasks.sh <AUTH0_TOKEN> [PROJECT_ID]"
  echo "   or: AUTH0_TOKEN=<token> ./scripts/seed-tasks.sh [PROJECT_ID]"
  exit 1
fi

echo "Seeding tasks for project ID $PROJECT_ID..."
echo "API Base URL: $API_BASE_URL"
echo "Trello Board ID: $TRELLO_BOARD_ID"
echo ""

# Function to create a task
create_task() {
  local name="$1"
  local description="$2"
  local category="$3"
  local status="$4"
  
  response=$(curl -s -w "\n%{http_code}" -X POST "$API_BASE_URL/api/projects/$PROJECT_ID/tasks" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $AUTH_TOKEN" \
    -d "{
      \"trello_board_id\": \"$TRELLO_BOARD_ID\",
      \"name\": \"$name\",
      \"description\": \"$description\",
      \"category\": \"$category\",
      \"status\": \"$status\"
    }")
  
  http_code=$(echo "$response" | tail -n1)
  body=$(echo "$response" | sed '$d')
  
  if [ "$http_code" -eq 200 ] || [ "$http_code" -eq 201 ]; then
    echo "✓ Created: $name ($status)"
    return 0
  else
    echo "✗ Failed: $name - HTTP $http_code"
    echo "  Response: $body"
    return 1
  fi
}

success_count=0
error_count=0

# To Do tasks
echo "Processing To Do list..."
create_task "Implement user authentication" "Set up JWT tokens and login flow" "Feature" "To Do" && ((success_count++)) || ((error_count++))
create_task "Design database schema" "Create ERD and define all tables" "Feature" "To Do" && ((success_count++)) || ((error_count++))
create_task "Set up CI/CD pipeline" "Configure GitHub Actions for automated deployments" "Enhancement" "To Do" && ((success_count++)) || ((error_count++))
create_task "Create API documentation" "Write OpenAPI specs for all endpoints" "Data" "To Do" && ((success_count++)) || ((error_count++))
create_task "Build landing page" "Design and implement homepage with hero section" "Design" "To Do" && ((success_count++)) || ((error_count++))
create_task "Implement file upload feature" "Allow users to upload images and documents" "Feature" "To Do" && ((success_count++)) || ((error_count++))
create_task "Add email notifications" "Integrate SendGrid for transactional emails" "Feature" "To Do" && ((success_count++)) || ((error_count++))
create_task "Create admin dashboard" "Build interface for managing users and content" "Feature" "To Do" && ((success_count++)) || ((error_count++))
create_task "Implement search functionality" "Add full-text search across all content" "Feature" "To Do" && ((success_count++)) || ((error_count++))
create_task "Set up error tracking" "Configure Sentry for production error monitoring" "Enhancement" "To Do" && ((success_count++)) || ((error_count++))
create_task "Design mobile responsive layout" "Ensure all pages work on mobile devices" "Design" "To Do" && ((success_count++)) || ((error_count++))
create_task "Add user profile pages" "Create profile view and edit functionality" "Feature" "To Do" && ((success_count++)) || ((error_count++))
create_task "Implement payment integration" "Set up Stripe for subscription payments" "Feature" "To Do" && ((success_count++)) || ((error_count++))
create_task "Create onboarding flow" "Build welcome tutorial for new users" "Design" "To Do" && ((success_count++)) || ((error_count++))

# In Progress tasks
echo ""
echo "Processing In Progress list..."
create_task "Build REST API endpoints" "Create CRUD operations for main resources" "Feature" "In Progress" && ((success_count++)) || ((error_count++))
create_task "Implement real-time chat" "Add WebSocket support for messaging" "Feature" "In Progress" && ((success_count++)) || ((error_count++))
create_task "Create data export feature" "Allow users to download their data as CSV" "Feature" "In Progress" && ((success_count++)) || ((error_count++))
create_task "Build analytics dashboard" "Show usage statistics and metrics" "Feature" "In Progress" && ((success_count++)) || ((error_count++))
create_task "Implement rate limiting" "Add API throttling to prevent abuse" "Enhancement" "In Progress" && ((success_count++)) || ((error_count++))

# Testing tasks
echo ""
echo "Processing Testing list..."
create_task "Write unit tests" "Add Jest tests for all utility functions" "Enhancement" "Testing" && ((success_count++)) || ((error_count++))
create_task "Integration testing" "Test API endpoints with real database" "Enhancement" "Testing" && ((success_count++)) || ((error_count++))
create_task "E2E testing setup" "Configure Playwright for browser testing" "Enhancement" "Testing" && ((success_count++)) || ((error_count++))
create_task "Performance testing" "Load test API endpoints under stress" "Enhancement" "Testing" && ((success_count++)) || ((error_count++))
create_task "Security audit" "Review code for vulnerabilities and best practices" "Fix" "Testing" && ((success_count++)) || ((error_count++))
create_task "Accessibility testing" "Ensure WCAG compliance for all pages" "Enhancement" "Testing" && ((success_count++)) || ((error_count++))

# Done tasks
echo ""
echo "Processing Done list..."
create_task "Project initialization" "Set up repository and basic project structure" "Feature" "Done" && ((success_count++)) || ((error_count++))
create_task "Environment configuration" "Configure dev, staging, and production environments" "Enhancement" "Done" && ((success_count++)) || ((error_count++))
create_task "Initial design mockups" "Created wireframes for all major features" "Design" "Done" && ((success_count++)) || ((error_count++))
create_task "Database setup" "Created initial migrations and seed data" "Feature" "Done" && ((success_count++)) || ((error_count++))
create_task "Deployment pipeline" "Set up automated deployments to production" "Enhancement" "Done" && ((success_count++)) || ((error_count++))
create_task "Logo and branding" "Finalized company logo and color scheme" "Design" "Done" && ((success_count++)) || ((error_count++))

echo ""
echo "=== Summary ==="
echo "✓ Successfully created: $success_count tasks"
echo "✗ Failed: $error_count tasks"
echo "Total: $((success_count + error_count)) tasks"

