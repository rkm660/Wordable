#!/usr/bin/env node

/**
 * Script to seed mock notifications into the database
 * Usage: node scripts/seed-notifications.js <AUTH0_TOKEN> [PROJECT_ID]
 * 
 * Example: node scripts/seed-notifications.js <token> 13
 */

const API_BASE_URL = process.env.API_BASE_URL || 'https://lively-api-staging.fly.dev'
const args = process.argv.slice(2)
const AUTH_TOKEN = args[0] || process.env.AUTH0_TOKEN
const PROJECT_ID = args[1] || '13'

if (!AUTH_TOKEN) {
  console.error('Error: AUTH0_TOKEN is required')
  console.error('Usage: node scripts/seed-notifications.js <AUTH0_TOKEN> [PROJECT_ID]')
  console.error('   or: AUTH0_TOKEN=<token> node scripts/seed-notifications.js [PROJECT_ID]')
  process.exit(1)
}

console.log(`Seeding notifications for project ID ${PROJECT_ID}...`)
console.log(`API Base URL: ${API_BASE_URL}`)
console.log('')

let successCount = 0
let errorCount = 0

async function createNotification(message) {
  const jsonData = { message }
  
  try {
    const response = await fetch(`${API_BASE_URL}/api/projects/${PROJECT_ID}/notifications`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${AUTH_TOKEN}`
      },
      body: JSON.stringify(jsonData)
    })
    
    const body = await response.text()
    
    if (response.ok) {
      console.log(`✓ Created: ${message}`)
      successCount++
      return true
    } else {
      console.log(`✗ Failed: ${message} - HTTP ${response.status}`)
      console.log(`  Response: ${body}`)
      errorCount++
      return false
    }
  } catch (error) {
    console.log(`✗ Failed: ${message} - ${error.message}`)
    errorCount++
    return false
  }
}

async function seedNotifications() {
  console.log('Creating notifications...')
  
  const notifications = [
    'New message in project chat',
    'New commit to Project Alpha',
    'Issue #42 needs attention',
    'New release v1.2.0 is live',
    'Task "Design review" completed',
    'Task "API integration" assigned to you',
    'Preview deployment completed',
    'Sarah M. mentioned you in a message',
    'Issue #38 has been resolved',
    'Task "Database migration" in progress'
  ]
  
  for (const notification of notifications) {
    await createNotification(notification)
  }
  
  console.log('')
  console.log('=== Summary ===')
  console.log(`✓ Successfully created: ${successCount} notifications`)
  console.log(`✗ Failed: ${errorCount} notifications`)
  console.log(`Total: ${successCount + errorCount} notifications`)
}

seedNotifications().catch(error => {
  console.error('Unexpected error:', error)
  process.exit(1)
})

