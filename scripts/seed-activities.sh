#!/bin/bash

# Script to seed mock activities into the database
# Usage: ./scripts/seed-activities.sh <AUTH0_TOKEN> [PROJECT_ID]

API_BASE_URL="${API_BASE_URL:-https://lively-api-staging.fly.dev}"
AUTH_TOKEN="${1:-${AUTH0_TOKEN}}"
PROJECT_ID="${2:-19}"

if [ -z "$AUTH_TOKEN" ]; then
  echo "Error: AUTH0_TOKEN is required"
  echo "Usage: ./scripts/seed-activities.sh <AUTH0_TOKEN> [PROJECT_ID]"
  echo "   or: AUTH0_TOKEN=<token> ./scripts/seed-activities.sh [PROJECT_ID]"
  exit 1
fi

echo "Seeding activities for project ID $PROJECT_ID..."
echo "API Base URL: $API_BASE_URL"
echo ""

# Function to create an activity
create_activity() {
  local name="$1"
  local author="$2"
  
  response=$(curl -s -w "\n%{http_code}" -X POST "$API_BASE_URL/api/projects/$PROJECT_ID/activities" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $AUTH_TOKEN" \
    -d "{
      \"name\": \"$name\",
      \"author\": \"$author\"
    }")
  
  http_code=$(echo "$response" | tail -n1)
  body=$(echo "$response" | sed '$d')
  
  if [ "$http_code" -eq 200 ] || [ "$http_code" -eq 201 ]; then
    echo "✓ Created: $name"
    return 0
  else
    echo "✗ Failed: $name - HTTP $http_code"
    echo "  Response: $body"
    return 1
  fi
}

success_count=0
error_count=0

# Activities from previous mock data
echo "Creating activities..."
create_activity "Completed task: Database setup" "Sarah M." && ((success_count++)) || ((error_count++))
create_activity "Created task: Implement payment integration" "Jennifer L." && ((success_count++)) || ((error_count++))
create_activity "Updated task: Build REST API endpoints" "Michael T." && ((success_count++)) || ((error_count++))
create_activity "Added blocker: Third-party API rate limits" "David K." && ((success_count++)) || ((error_count++))
create_activity "Completed task: Deployment pipeline" "Sarah M." && ((success_count++)) || ((error_count++))

echo ""
echo "=== Summary ==="
echo "✓ Successfully created: $success_count activities"
echo "✗ Failed: $error_count activities"
echo "Total: $((success_count + error_count)) activities"

