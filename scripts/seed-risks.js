#!/usr/bin/env node

/**
 * Script to seed mock risks into the database
 * Usage: node scripts/seed-risks.js <AUTH0_TOKEN> [PROJECT_ID]
 * 
 * Example: node scripts/seed-risks.js <token> 19
 */

const API_BASE_URL = process.env.API_BASE_URL || 'https://lively-api-staging.fly.dev'
const args = process.argv.slice(2)
const AUTH_TOKEN = args[0] || process.env.AUTH0_TOKEN
const PROJECT_ID = args[1] || '19'

if (!AUTH_TOKEN) {
  console.error('Error: AUTH0_TOKEN is required')
  console.error('Usage: node scripts/seed-risks.js <AUTH0_TOKEN> [PROJECT_ID]')
  console.error('   or: AUTH0_TOKEN=<token> node scripts/seed-risks.js [PROJECT_ID]')
  process.exit(1)
}

console.log(`Seeding risks for project ID ${PROJECT_ID}...`)
console.log(`API Base URL: ${API_BASE_URL}`)
console.log('')

let successCount = 0
let errorCount = 0

async function createRisk(name, description, impact, probability) {
  const jsonData = { name, description, impact, probability }
  
  try {
    const response = await fetch(`${API_BASE_URL}/api/projects/${PROJECT_ID}/risks`, {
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

async function seedRisks() {
  console.log('Creating risks...')
  
  await createRisk('Scope creep in authentication', 'Additional security requirements may extend timeline', 'Medium', 'Medium')
  await createRisk('Third-party service dependencies', 'Delays in external service integrations could impact delivery', 'High', 'Low')
  
  console.log('')
  console.log('=== Summary ===')
  console.log(`✓ Successfully created: ${successCount} risks`)
  console.log(`✗ Failed: ${errorCount} risks`)
  console.log(`Total: ${successCount + errorCount} risks`)
}

seedRisks().catch(error => {
  console.error('Unexpected error:', error)
  process.exit(1)
})

