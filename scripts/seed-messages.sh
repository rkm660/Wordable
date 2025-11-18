#!/bin/bash

# Script to seed mock messages into the database for a project
# Usage: ./scripts/seed-messages.sh <PROJECT_ID> <CLIENT_ID> [SUPABASE_URL] [SUPABASE_ANON_KEY]

PROJECT_ID="${1:-13}"
CLIENT_ID="${2}"
SUPABASE_URL="${3:-https://muzvxsbjudxshkvpfqgv.supabase.co}"
SUPABASE_ANON_KEY="${4:-eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im11enZ4c2JqdWR4c2hrdnBmcWd2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMyOTMyODUsImV4cCI6MjA3ODg2OTI4NX0.Dr33eHmk48TEqO9GflkXOUGfclmFYrhO7L69GNhdhls}"
ENGINEER_ID=20714

if [ -z "$CLIENT_ID" ]; then
  echo "Error: CLIENT_ID (Auth0 user ID) is required"
  echo "Usage: ./scripts/seed-messages.sh <PROJECT_ID> <CLIENT_ID> [SUPABASE_URL] [SUPABASE_ANON_KEY]"
  echo "   or: ./scripts/seed-messages.sh <PROJECT_ID> <CLIENT_ID>"
  exit 1
fi

echo "Seeding messages for project ID $PROJECT_ID..."
echo "Supabase URL: $SUPABASE_URL"
echo "Client ID: $CLIENT_ID"
echo ""

# Function to create a message
create_message() {
  local message_text="$1"
  local sender_type="$2"  # "client" or "engineer"
  
  local client_id_value="null"
  local engineer_id_value="null"
  
  if [ "$sender_type" = "client" ]; then
    client_id_value="\"$CLIENT_ID\""
    engineer_id_value="$ENGINEER_ID"
  else
    client_id_value="null"
    engineer_id_value="$ENGINEER_ID"
  fi
  
  # Use jq to properly escape JSON, or fallback to manual escaping
  if command -v jq &> /dev/null; then
    if [ "$client_id_value" = "null" ]; then
      json_data=$(jq -n \
        --arg msg "$message_text" \
        --argjson engineer_id "$engineer_id_value" \
        --argjson project_id "$PROJECT_ID" \
        '{message: $msg, client_id: null, engineer_id: $engineer_id, project_id: $project_id}')
    else
      json_data=$(jq -n \
        --arg msg "$message_text" \
        --arg client_id "$CLIENT_ID" \
        --argjson engineer_id "$engineer_id_value" \
        --argjson project_id "$PROJECT_ID" \
        '{message: $msg, client_id: $client_id, engineer_id: $engineer_id, project_id: $project_id}')
    fi
  else
    # Manual escaping: escape backslashes and quotes
    escaped_message=$(echo "$message_text" | sed 's/\\/\\\\/g' | sed 's/"/\\"/g')
    if [ "$client_id_value" = "null" ]; then
      json_data="{\"message\": \"$escaped_message\", \"client_id\": null, \"engineer_id\": $engineer_id_value, \"project_id\": $PROJECT_ID}"
    else
      json_data="{\"message\": \"$escaped_message\", \"client_id\": $client_id_value, \"engineer_id\": $engineer_id_value, \"project_id\": $PROJECT_ID}"
    fi
  fi
  
  response=$(curl -s -w "\n%{http_code}" -X POST "$SUPABASE_URL/rest/v1/Message" \
    -H "Content-Type: application/json" \
    -H "apikey: $SUPABASE_ANON_KEY" \
    -H "Authorization: Bearer $SUPABASE_ANON_KEY" \
    -H "Prefer: return=representation" \
    -d "$json_data")
  
  http_code=$(echo "$response" | tail -n1)
  body=$(echo "$response" | sed '$d')
  
  if [ "$http_code" -eq 200 ] || [ "$http_code" -eq 201 ]; then
    echo "✓ Created: $message_text"
    return 0
  else
    echo "✗ Failed: $message_text - HTTP $http_code"
    echo "  Response: $body"
    return 1
  fi
}

success_count=0
error_count=0

# Messages from previous mock data
# Messages will be created with default timestamps (now), but we add small delays
# to create a natural conversation flow
echo "Creating messages..."
# Client message
create_message "Hey! I just pushed the latest changes to the repo. Let me know what you think." "client" && ((success_count++)) || ((error_count++))
sleep 1

# Engineer message
create_message "Thanks! I'll review them shortly and get back to you." "engineer" && ((success_count++)) || ((error_count++))
sleep 1

# Engineer message
create_message "I've completed the review. Everything looks good!" "engineer" && ((success_count++)) || ((error_count++))
sleep 1

# Client message
create_message "Great! What should we work on next?" "client" && ((success_count++)) || ((error_count++))
sleep 1

# Engineer message
create_message "Great work on the latest feature! I'll review it shortly." "engineer" && ((success_count++)) || ((error_count++))

echo ""
echo "=== Summary ==="
echo "✓ Successfully created: $success_count messages"
echo "✗ Failed: $error_count messages"
echo "Total: $((success_count + error_count)) messages"

