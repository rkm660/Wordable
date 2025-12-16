#!/usr/bin/env node

/**
 * Script to seed mock activities into the database
 * Usage: node scripts/seed-activities.js <AUTH0_TOKEN> [PROJECT_ID]
 * 
 * Example: node scripts/seed-activities.js <token> 19
 */

const API_BASE_URL = process.env.API_BASE_URL || 'https://lively-api-staging.fly.dev'
const args = process.argv.slice(2)
const AUTH_TOKEN = args[0] || process.env.AUTH0_TOKEN
const PROJECT_ID = args[1] || '19'

if (!AUTH_TOKEN) {
  console.error('Error: AUTH0_TOKEN is required')
  console.error('Usage: node scripts/seed-activities.js <AUTH0_TOKEN> [PROJECT_ID]')
  console.error('   or: AUTH0_TOKEN=<token> node scripts/seed-activities.js [PROJECT_ID]')
  process.exit(1)
}

console.log(`Seeding activities for project ID ${PROJECT_ID}...`)
console.log(`API Base URL: ${API_BASE_URL}`)
console.log('')

let successCount = 0
let errorCount = 0

async function createActivity(name, author) {
  const jsonData = { name, author }
  
  try {
    const response = await fetch(`${API_BASE_URL}/api/projects/${PROJECT_ID}/activities`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${AUTH_TOKEN}`
      },
      body: JSON.stringify(jsonData)
    })
    
    const body = await response.text()
    
    if (response.ok) {
      console.log(`✓ Created: ${name}`)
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

async function seedActivities() {
  console.log('Creating activities...')
  
  await createActivity('Completed task: Database setup', 'Sarah M.')
  await createActivity('Created task: Implement payment integration', 'Jennifer L.')
  await createActivity('Updated task: Build REST API endpoints', 'Michael T.')
  await createActivity('Added blocker: Third-party API rate limits', 'David K.')
  await createActivity('Completed task: Deployment pipeline', 'Sarah M.')
  
  console.log('')
  console.log('=== Summary ===')
  console.log(`✓ Successfully created: ${successCount} activities`)
  console.log(`✗ Failed: ${errorCount} activities`)
  console.log(`Total: ${successCount + errorCount} activities`)
}

seedActivities().catch(error => {
  console.error('Unexpected error:', error)
  process.exit(1)
})

