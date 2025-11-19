#!/bin/bash

# Script to seed mock releases into the database
# Usage: ./scripts/seed-mocks.sh <AUTH0_TOKEN>

API_BASE_URL="${API_BASE_URL:-http://localhost:8080}"
PROJECT_ID=17
AUTH_TOKEN="${1:-${AUTH0_TOKEN}}"

if [ -z "$AUTH_TOKEN" ]; then
  echo "Error: AUTH0_TOKEN is required"
  echo "Usage: ./scripts/seed-mocks.sh <AUTH0_TOKEN>"
  echo "   or: AUTH0_TOKEN=<token> ./scripts/seed-mocks.sh"
  exit 1
fi

echo "Seeding mock releases for project ID $PROJECT_ID..."
echo "API Base URL: $API_BASE_URL"
echo ""

# Function to create a release
# release_notes should be comma-separated, will be converted to array
create_release() {
  local version="$1"
  local environment="$2"
  local status="$3"
  local release_notes="$4"
  
  # Use Python or jq to properly construct JSON with release_notes as an array
  if command -v python3 &> /dev/null; then
    local json_data=$(python3 -c "
import json
import sys
# Split comma-separated notes and trim whitespace
notes = [note.strip() for note in sys.argv[4].split(',') if note.strip()]
data = {
    'version': sys.argv[1],
    'environment': sys.argv[2],
    'status': sys.argv[3],
    'release_notes': notes
}
print(json.dumps(data))
" "$version" "$environment" "$status" "$release_notes")
  elif command -v jq &> /dev/null; then
    # Split comma-separated notes into array (using gsub to trim)
    local notes_array=$(echo "$release_notes" | jq -R -s -c 'split(",") | map(gsub("^\\s+|\\s+$"; "")) | map(select(length > 0))')
    local json_data=$(jq -n \
      --arg version "$version" \
      --arg environment "$environment" \
      --arg status "$status" \
      --argjson release_notes "$notes_array" \
      '{version: $version, environment: $environment, status: $status, release_notes: $release_notes}')
  else
    # Fallback: manually construct array (basic escaping)
    IFS=',' read -ra NOTES <<< "$release_notes"
    local notes_json="["
    local first=true
    for note in "${NOTES[@]}"; do
      note=$(echo "$note" | sed 's/^[[:space:]]*//;s/[[:space:]]*$//')  # trim
      if [ -n "$note" ]; then
        escaped_note=$(echo "$note" | sed 's/\\/\\\\/g' | sed 's/"/\\"/g')
        if [ "$first" = true ]; then
          notes_json+="\"$escaped_note\""
          first=false
        else
          notes_json+=",\"$escaped_note\""
        fi
      fi
    done
    notes_json+="]"
    local json_data="{\"version\":\"$version\",\"environment\":\"$environment\",\"status\":\"$status\",\"release_notes\":$notes_json}"
  fi
  
  response=$(curl -s -w "\n%{http_code}" -X POST "$API_BASE_URL/api/projects/$PROJECT_ID/releases" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $AUTH_TOKEN" \
    -d "$json_data")
  
  http_code=$(echo "$response" | tail -n1)
  body=$(echo "$response" | sed '$d')
  
  if [ "$http_code" -eq 200 ] || [ "$http_code" -eq 201 ]; then
    echo "✓ Created: $version ($environment, $status)"
    return 0
  else
    echo "✗ Failed: $version - HTTP $http_code"
    echo "  Response: $body"
    return 1
  fi
}

success_count=0
error_count=0

# Create releases
# Latest version: staging with status "draft"
# Second version: production with status "live"
# All previous: production with status "previous"
# Release notes are comma-separated
echo "Creating releases..."

# Previous releases (oldest first)
create_release "v1.9.2" "production" "previous" "Legacy version - Final release of v1.x series" && ((success_count++)) || ((error_count++))

create_release "v2.0.3" "production" "previous" "Initial release of version 2.0, Complete UI redesign, New task management system, Enhanced file sharing capabilities, Improved chat interface" && ((success_count++)) || ((error_count++))

create_release "v2.0.4" "production" "previous" "Security updates and performance optimizations, Security patches applied, Database query optimizations, Improved caching strategy" && ((success_count++)) || ((error_count++))

create_release "v2.0.5" "production" "previous" "Bug fixes and minor improvements, Fixed issue with file uploads, Improved error handling in chat, Updated UI components" && ((success_count++)) || ((error_count++))

create_release "v2.0.6" "production" "previous" "Additional bug fixes and improvements, Fixed memory leak in chat component, Improved file upload error handling, Enhanced mobile UI responsiveness" && ((success_count++)) || ((error_count++))

create_release "v2.0.7" "production" "previous" "Performance improvements and stability fixes, Optimized database queries, Reduced API response times, Fixed edge case in task assignment" && ((success_count++)) || ((error_count++))

# Current live release
create_release "v2.1.0" "production" "live" "Major feature update with improved performance and new dashboard, Added new analytics dashboard with real-time metrics, Improved page load times by 40%, Enhanced mobile responsiveness, Fixed critical bug in authentication flow, Updated dependencies for security patches" && ((success_count++)) || ((error_count++))

# Latest staging draft
create_release "v2.2.0" "staging" "draft" "Latest updates with enhanced features and bug fixes, New real-time collaboration features, Improved performance and stability, Enhanced security measures, Updated UI components, Bug fixes and optimizations" && ((success_count++)) || ((error_count++))

echo ""
echo "=== Summary ==="
echo "✓ Successfully created: $success_count releases"
echo "✗ Failed: $error_count releases"
echo "Total: $((success_count + error_count)) releases"

