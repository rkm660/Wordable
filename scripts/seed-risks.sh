#!/bin/bash

# Script to seed mock risks into the database
# Usage: ./scripts/seed-risks.sh <AUTH0_TOKEN> [PROJECT_ID]

API_BASE_URL="${API_BASE_URL:-https://lively-api-staging.fly.dev}"
AUTH_TOKEN="${1:-${AUTH0_TOKEN}}"
PROJECT_ID="${2:-19}"

if [ -z "$AUTH_TOKEN" ]; then
  echo "Error: AUTH0_TOKEN is required"
  echo "Usage: ./scripts/seed-risks.sh <AUTH0_TOKEN> [PROJECT_ID]"
  echo "   or: AUTH0_TOKEN=<token> ./scripts/seed-risks.sh [PROJECT_ID]"
  exit 1
fi

echo "Seeding risks for project ID $PROJECT_ID..."
echo "API Base URL: $API_BASE_URL"
echo ""

# Function to create a risk
create_risk() {
  local name="$1"
  local description="$2"
  local impact="$3"
  local probability="$4"
  
  response=$(curl -s -w "\n%{http_code}" -X POST "$API_BASE_URL/api/projects/$PROJECT_ID/risks" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $AUTH_TOKEN" \
    -d "{
      \"name\": \"$name\",
      \"description\": \"$description\",
      \"impact\": \"$impact\",
      \"probability\": \"$probability\"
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

# Risks from previous mock data
echo "Creating risks..."
create_risk "Scope creep in authentication" "Additional security requirements may extend timeline" "Medium" "Medium" && ((success_count++)) || ((error_count++))
create_risk "Third-party service dependencies" "Delays in external service integrations could impact delivery" "High" "Low" && ((success_count++)) || ((error_count++))

echo ""
echo "=== Summary ==="
echo "✓ Successfully created: $success_count risks"
echo "✗ Failed: $error_count risks"
echo "Total: $((success_count + error_count)) risks"

