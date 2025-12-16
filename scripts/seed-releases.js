#!/usr/bin/env node

/**
 * Script to seed mock releases into the database
 * Usage: node scripts/seed-releases.js [PROJECT_ID]
 * 
 * Example: node scripts/seed-releases.js 29
 * 
 * Requires AUTH0_TOKEN environment variable to be set.
 */

const API_BASE_URL = process.env.API_BASE_URL || 'https://lively-api-staging.fly.dev'
const args = process.argv.slice(2)
const AUTH_TOKEN = process.env.AUTH0_TOKEN
const PROJECT_ID = args[0] || '29'

if (!AUTH_TOKEN) {
  console.error('Error: AUTH0_TOKEN environment variable is required')
  console.error('Usage: node scripts/seed-releases.js [PROJECT_ID]')
  console.error('   Set AUTH0_TOKEN in your .env file or export it before running the script')
  process.exit(1)
}

console.log(`Seeding releases for project ID ${PROJECT_ID}...`)
console.log(`API Base URL: ${API_BASE_URL}`)
console.log('')

let successCount = 0
let errorCount = 0

async function createRelease(version, environment, status, releaseNotes) {
  // Split comma-separated notes and trim whitespace
  const notes = releaseNotes.split(',').map(note => note.trim()).filter(note => note.length > 0)
  
  const jsonData = {
    version,
    environment,
    status,
    release_notes: notes
  }
  
  try {
    const response = await fetch(`${API_BASE_URL}/api/projects/${PROJECT_ID}/releases`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${AUTH_TOKEN}`
      },
      body: JSON.stringify(jsonData)
    })
    
    const body = await response.text()
    
    if (response.ok) {
      console.log(`✓ Created: ${version} (${environment}, ${status})`)
      successCount++
      return true
    } else {
      console.log(`✗ Failed: ${version} - HTTP ${response.status}`)
      console.log(`  Response: ${body}`)
      errorCount++
      return false
    }
  } catch (error) {
    console.log(`✗ Failed: ${version} - ${error.message}`)
    errorCount++
    return false
  }
}

async function seedReleases() {
  console.log('Creating releases...')
  
  await createRelease('v2.2.0', 'staging', 'draft', 'Latest updates with enhanced features and bug fixes, New real-time collaboration features, Improved performance and stability, Enhanced security measures, Updated UI components, Bug fixes and optimizations')
  await createRelease('v2.1.0', 'production', 'live', 'Major feature update with improved performance and new dashboard, Added new analytics dashboard with real-time metrics, Improved page load times by 40%, Enhanced mobile responsiveness, Fixed critical bug in authentication flow, Updated dependencies for security patches')
  await createRelease('v2.0.5', 'production', 'previous', 'Bug fixes and minor improvements, Fixed issue with file uploads, Improved error handling in chat, Updated UI components')
  await createRelease('v2.0.4', 'production', 'previous', 'Security updates and performance optimizations, Security patches applied, Database query optimizations, Improved caching strategy')
  await createRelease('v2.0.3', 'production', 'previous', 'Initial release of version 2.0, Complete UI redesign, New task management system, Enhanced file sharing capabilities, Improved chat interface')
  await createRelease('v2.0.2', 'production', 'previous', 'Performance improvements and bug fixes, Optimized database queries, Fixed memory leak in chat component, Improved error handling')
  await createRelease('v2.0.1', 'production', 'previous', 'Hotfix release, Fixed critical authentication bug, Resolved file upload timeout issues, Improved API response times')
  await createRelease('v1.9.2', 'production', 'previous', 'Legacy version - Final release of v1.x series')
  
  console.log('')
  console.log('=== Summary ===')
  console.log(`✓ Successfully created: ${successCount} releases`)
  console.log(`✗ Failed: ${errorCount} releases`)
  console.log(`Total: ${successCount + errorCount} releases`)
}

seedReleases().catch(error => {
  console.error('Unexpected error:', error)
  process.exit(1)
})

