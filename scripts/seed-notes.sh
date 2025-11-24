#!/bin/bash

# Script to seed mock notes into the database
# Usage: ./scripts/seed-notes.sh <AUTH0_TOKEN> [PROJECT_ID]

API_BASE_URL="${API_BASE_URL:-https://lively-api-staging.fly.dev}"
AUTH_TOKEN="${1:-${AUTH0_TOKEN}}"
PROJECT_ID="${2:-19}"

if [ -z "$AUTH_TOKEN" ]; then
  echo "Error: AUTH0_TOKEN is required"
  echo "Usage: ./scripts/seed-notes.sh <AUTH0_TOKEN> [PROJECT_ID]"
  echo "   or: AUTH0_TOKEN=<token> ./scripts/seed-notes.sh [PROJECT_ID]"
  exit 1
fi

echo "Seeding notes for project ID $PROJECT_ID..."
echo "API Base URL: $API_BASE_URL"
echo ""

# Function to create a note
create_note() {
  local name="$1"
  local author="$2"
  
  response=$(curl -s -w "\n%{http_code}" -X POST "$API_BASE_URL/api/projects/$PROJECT_ID/notes" \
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

# Notes from previous mock data
echo "Creating notes..."
create_note "Consider adding two-factor authentication in Phase 2" "Sarah M." && ((success_count++)) || ((error_count++))
create_note "Performance testing revealed some bottlenecks in API endpoints" "Michael T." && ((success_count++)) || ((error_count++))
create_note "Successfully completed initial deployment to staging environment" "David K." && ((success_count++)) || ((error_count++))

echo ""
echo "=== Summary ==="
echo "✓ Successfully created: $success_count notes"
echo "✗ Failed: $error_count notes"
echo "Total: $((success_count + error_count)) notes"

