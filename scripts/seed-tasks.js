#!/usr/bin/env node

/**
 * Script to seed mock tasks from Tasks.tsx into the database
 * Usage: node scripts/seed-tasks.js <AUTH0_TOKEN> [PROJECT_ID]
 * 
 * Example: node scripts/seed-tasks.js <token> 19
 */

const API_BASE_URL = process.env.API_BASE_URL || 'https://lively-api-staging.fly.dev'
const args = process.argv.slice(2)
const AUTH_TOKEN = args[0] || process.env.AUTH0_TOKEN
const PROJECT_ID = args[1] || '19'
const TRELLO_BOARD_ID = 'trello_board_123'

if (!AUTH_TOKEN) {
  console.error('Error: AUTH0_TOKEN is required')
  console.error('Usage: node scripts/seed-tasks.js <AUTH0_TOKEN> [PROJECT_ID]')
  console.error('   or: AUTH0_TOKEN=<token> node scripts/seed-tasks.js [PROJECT_ID]')
  process.exit(1)
}

console.log(`Seeding tasks for project ID ${PROJECT_ID}...`)
console.log(`API Base URL: ${API_BASE_URL}`)
console.log(`Trello Board ID: ${TRELLO_BOARD_ID}`)
console.log('')

let successCount = 0
let errorCount = 0

async function createTask(name, description, category, status) {
  const jsonData = {
    trello_board_id: TRELLO_BOARD_ID,
    name,
    description,
    category,
    status
  }
  
  try {
    const response = await fetch(`${API_BASE_URL}/api/projects/${PROJECT_ID}/tasks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${AUTH_TOKEN}`
      },
      body: JSON.stringify(jsonData)
    })
    
    const body = await response.text()
    
    if (response.ok) {
      console.log(`✓ Created: ${name} (${status})`)
      successCount++
      return true
    } else {
      console.log(`✗ Failed: ${name} - HTTP ${response.status}`)
      console.log(`  Response: ${body}`)
      errorCount++
      return false
    }
  } catch (error) {
    console.log(`✗ Failed: ${name} - ${error.message}`)
    errorCount++
    return false
  }
}

async function seedTasks() {
  // To Do tasks
  console.log('Processing To Do list...')
  const toDoTasks = [
    ['Implement user authentication', 'Set up JWT tokens and login flow', 'Feature', 'To Do'],
    ['Design database schema', 'Create ERD and define all tables', 'Feature', 'To Do'],
    ['Set up CI/CD pipeline', 'Configure GitHub Actions for automated deployments', 'Enhancement', 'To Do'],
    ['Create API documentation', 'Write OpenAPI specs for all endpoints', 'Data', 'To Do'],
    ['Build landing page', 'Design and implement homepage with hero section', 'Design', 'To Do'],
    ['Implement file upload feature', 'Allow users to upload images and documents', 'Feature', 'To Do'],
    ['Add email notifications', 'Integrate SendGrid for transactional emails', 'Feature', 'To Do'],
    ['Create admin dashboard', 'Build interface for managing users and content', 'Feature', 'To Do'],
    ['Implement search functionality', 'Add full-text search across all content', 'Feature', 'To Do'],
    ['Set up error tracking', 'Configure Sentry for production error monitoring', 'Enhancement', 'To Do'],
    ['Design mobile responsive layout', 'Ensure all pages work on mobile devices', 'Design', 'To Do'],
    ['Add user profile pages', 'Create profile view and edit functionality', 'Feature', 'To Do'],
    ['Implement payment integration', 'Set up Stripe for subscription payments', 'Feature', 'To Do'],
    ['Create onboarding flow', 'Build welcome tutorial for new users', 'Design', 'To Do']
  ]
  
  for (const [name, description, category, status] of toDoTasks) {
    await createTask(name, description, category, status)
  }
  
  // In Progress tasks
  console.log('')
  console.log('Processing In Progress list...')
  const inProgressTasks = [
    ['Build REST API endpoints', 'Create CRUD operations for main resources', 'Feature', 'In Progress'],
    ['Implement real-time chat', 'Add WebSocket support for messaging', 'Feature', 'In Progress'],
    ['Create data export feature', 'Allow users to download their data as CSV', 'Feature', 'In Progress'],
    ['Build analytics dashboard', 'Show usage statistics and metrics', 'Feature', 'In Progress'],
    ['Implement rate limiting', 'Add API throttling to prevent abuse', 'Enhancement', 'In Progress']
  ]
  
  for (const [name, description, category, status] of inProgressTasks) {
    await createTask(name, description, category, status)
  }
  
  // Testing tasks
  console.log('')
  console.log('Processing Testing list...')
  const testingTasks = [
    ['Write unit tests', 'Add Jest tests for all utility functions', 'Enhancement', 'Testing'],
    ['Integration testing', 'Test API endpoints with real database', 'Enhancement', 'Testing'],
    ['E2E testing setup', 'Configure Playwright for browser testing', 'Enhancement', 'Testing'],
    ['Performance testing', 'Load test API endpoints under stress', 'Enhancement', 'Testing'],
    ['Security audit', 'Review code for vulnerabilities and best practices', 'Fix', 'Testing'],
    ['Accessibility testing', 'Ensure WCAG compliance for all pages', 'Enhancement', 'Testing']
  ]
  
  for (const [name, description, category, status] of testingTasks) {
    await createTask(name, description, category, status)
  }
  
  // Done tasks
  console.log('')
  console.log('Processing Done list...')
  const doneTasks = [
    ['Project initialization', 'Set up repository and basic project structure', 'Feature', 'Done'],
    ['Environment configuration', 'Configure dev, staging, and production environments', 'Enhancement', 'Done'],
    ['Initial design mockups', 'Created wireframes for all major features', 'Design', 'Done'],
    ['Database setup', 'Created initial migrations and seed data', 'Feature', 'Done'],
    ['Deployment pipeline', 'Set up automated deployments to production', 'Enhancement', 'Done'],
    ['Logo and branding', 'Finalized company logo and color scheme', 'Design', 'Done']
  ]
  
  for (const [name, description, category, status] of doneTasks) {
    await createTask(name, description, category, status)
  }
  
  console.log('')
  console.log('=== Summary ===')
  console.log(`✓ Successfully created: ${successCount} tasks`)
  console.log(`✗ Failed: ${errorCount} tasks`)
  console.log(`Total: ${successCount + errorCount} tasks`)
}

seedTasks().catch(error => {
  console.error('Unexpected error:', error)
  process.exit(1)
})

