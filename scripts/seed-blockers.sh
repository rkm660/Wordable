#!/bin/bash

# Script to seed mock blockers into the database
# Usage: ./scripts/seed-blockers.sh <AUTH0_TOKEN> [PROJECT_ID]

API_BASE_URL="${API_BASE_URL:-https://lively-api-staging.fly.dev}"
AUTH_TOKEN="${1:-${AUTH0_TOKEN}}"
PROJECT_ID="${2:-19}"

if [ -z "$AUTH_TOKEN" ]; then
  echo "Error: AUTH0_TOKEN is required"
  echo "Usage: ./scripts/seed-blockers.sh <AUTH0_TOKEN> [PROJECT_ID]"
  echo "   or: AUTH0_TOKEN=<token> ./scripts/seed-blockers.sh [PROJECT_ID]"
  exit 1
fi

echo "Seeding blockers for project ID $PROJECT_ID..."
echo "API Base URL: $API_BASE_URL"
echo ""

# Function to create a blocker
create_blocker() {
  local name="$1"
  local description="$2"
  local impact="$3"
  
  response=$(curl -s -w "\n%{http_code}" -X POST "$API_BASE_URL/api/projects/$PROJECT_ID/blockers" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $AUTH_TOKEN" \
    -d "{
      \"name\": \"$name\",
      \"description\": \"$description\",
      \"impact\": \"$impact\"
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

# Blockers from previous mock data
echo "Creating blockers..."
create_blocker "Third-party API rate limits" "Stripe API has strict rate limits that may impact payment processing during peak times" "Medium" && ((success_count++)) || ((error_count++))
create_blocker "Database migration complexity" "Complex schema changes require careful migration strategy to avoid downtime" "High" && ((success_count++)) || ((error_count++))

echo ""
echo "=== Summary ==="
echo "✓ Successfully created: $success_count blockers"
echo "✗ Failed: $error_count blockers"
echo "Total: $((success_count + error_count)) blockers"

