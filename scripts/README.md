# Seed Tasks Script

This script seeds mock tasks from the Tasks.tsx page into the database for project ID 8.

## Prerequisites

- A valid Auth0 token
- The API server running at `http://localhost:8080` (or set `API_BASE_URL` environment variable)

## Usage

### Option 1: Using the Shell Script (Recommended)

```bash
# Make sure the script is executable (already done)
./scripts/seed-tasks.sh <YOUR_AUTH0_TOKEN>
```

Or set the token as an environment variable:

```bash
AUTH0_TOKEN=<YOUR_AUTH0_TOKEN> ./scripts/seed-tasks.sh
```

### Option 2: Using the Node.js Script

Requires Node.js 18+ (for native fetch support):

```bash
AUTH0_TOKEN=<YOUR_AUTH0_TOKEN> node scripts/seed-tasks.js
```

You can also set the API base URL:

```bash
API_BASE_URL=http://localhost:8080 AUTH0_TOKEN=<YOUR_AUTH0_TOKEN> node scripts/seed-tasks.js
```

## What it does

The script will create 31 tasks across 4 status categories:
- **To Do**: 14 tasks
- **In Progress**: 5 tasks
- **Testing**: 6 tasks
- **Done**: 6 tasks

All tasks will be created with:
- Project ID: 8
- Trello Board ID: `trello_board_123` (mock)
- Categories: Feature, Enhancement, Fix, Design, Content
- Appropriate status based on their list

## Getting your Auth0 Token

You can get your Auth0 token from:
1. Browser DevTools → Application → Local Storage → Look for Auth0 tokens
2. Or use the Auth0 Management API to generate a token
3. Or extract it from your browser's network requests when logged in

