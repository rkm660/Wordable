#!/bin/bash

# Script to seed mock notifications into the database
# Usage: ./scripts/seed-notifications.sh <AUTH0_TOKEN> [PROJECT_ID]

API_BASE_URL="${API_BASE_URL:-https://lively-api-staging.fly.dev}"
AUTH_TOKEN="${1:-${AUTH0_TOKEN}}"
PROJECT_ID="${2:-13}"

if [ -z "$AUTH_TOKEN" ]; then
  echo "Error: AUTH0_TOKEN is required"
  echo "Usage: ./scripts/seed-notifications.sh <AUTH0_TOKEN> [PROJECT_ID]"
  echo "   or: AUTH0_TOKEN=<token> ./scripts/seed-notifications.sh [PROJECT_ID]"
  exit 1
fi

echo "Seeding notifications for project ID $PROJECT_ID..."
echo "API Base URL: $API_BASE_URL"
echo ""

# Function to create a notification
create_notification() {
  local message="$1"
  
  # Use jq to properly escape JSON, or fallback to manual escaping
  if command -v jq &> /dev/null; then
    json_data=$(jq -n --arg msg "$message" '{message: $msg}')
  else
    # Manual escaping: escape backslashes and quotes
    escaped_message=$(echo "$message" | sed 's/\\/\\\\/g' | sed 's/"/\\"/g')
    json_data="{\"message\": \"$escaped_message\"}"
  fi
  
  response=$(curl -s -w "\n%{http_code}" -X POST "$API_BASE_URL/api/projects/$PROJECT_ID/notifications" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $AUTH_TOKEN" \
    -d "$json_data")
  
  http_code=$(echo "$response" | tail -n1)
  body=$(echo "$response" | sed '$d')
  
  if [ "$http_code" -eq 200 ] || [ "$http_code" -eq 201 ]; then
    echo "✓ Created: $message"
    return 0
  else
    echo "✗ Failed: $message - HTTP $http_code"
    echo "  Response: $body"
    return 1
  fi
}

success_count=0
error_count=0

# Notifications from previous mock data
echo "Creating notifications..."
create_notification "New message in project chat" && ((success_count++)) || ((error_count++))
create_notification "New commit to Project Alpha" && ((success_count++)) || ((error_count++))
create_notification "Issue #42 needs attention" && ((success_count++)) || ((error_count++))
create_notification "New release v1.2.0 is live" && ((success_count++)) || ((error_count++))
create_notification "Task \"Design review\" completed" && ((success_count++)) || ((error_count++))
create_notification "Task \"API integration\" assigned to you" && ((success_count++)) || ((error_count++))
create_notification "Preview deployment completed" && ((success_count++)) || ((error_count++))
create_notification "Sarah M. mentioned you in a message" && ((success_count++)) || ((error_count++))
create_notification "Issue #38 has been resolved" && ((success_count++)) || ((error_count++))
create_notification "Task \"Database migration\" in progress" && ((success_count++)) || ((error_count++))

echo ""
echo "=== Summary ==="
echo "✓ Successfully created: $success_count notifications"
echo "✗ Failed: $error_count notifications"
echo "Total: $((success_count + error_count)) notifications"

