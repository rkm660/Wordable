#!/usr/bin/env node

/**
 * Script to seed mock notes into the database
 * Usage: node scripts/seed-notes.js <AUTH0_TOKEN> [PROJECT_ID]
 * 
 * Example: node scripts/seed-notes.js <token> 19
 */

const API_BASE_URL = process.env.API_BASE_URL || 'https://lively-api-staging.fly.dev'
const args = process.argv.slice(2)
const AUTH_TOKEN = args[0] || process.env.AUTH0_TOKEN
const PROJECT_ID = args[1] || '19'

if (!AUTH_TOKEN) {
  console.error('Error: AUTH0_TOKEN is required')
  console.error('Usage: node scripts/seed-notes.js <AUTH0_TOKEN> [PROJECT_ID]')
  console.error('   or: AUTH0_TOKEN=<token> node scripts/seed-notes.js [PROJECT_ID]')
  process.exit(1)
}

console.log(`Seeding notes for project ID ${PROJECT_ID}...`)
console.log(`API Base URL: ${API_BASE_URL}`)
console.log('')

let successCount = 0
let errorCount = 0

async function createNote(name, author) {
  const jsonData = { name, author }
  
  try {
    const response = await fetch(`${API_BASE_URL}/api/projects/${PROJECT_ID}/notes`, {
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

async function seedNotes() {
  console.log('Creating notes...')
  
  await createNote('Consider adding two-factor authentication in Phase 2', 'Sarah M.')
  await createNote('Performance testing revealed some bottlenecks in API endpoints', 'Michael T.')
  await createNote('Successfully completed initial deployment to staging environment', 'David K.')
  
  console.log('')
  console.log('=== Summary ===')
  console.log(`✓ Successfully created: ${successCount} notes`)
  console.log(`✗ Failed: ${errorCount} notes`)
  console.log(`Total: ${successCount + errorCount} notes`)
}

seedNotes().catch(error => {
  console.error('Unexpected error:', error)
  process.exit(1)
})

