#!/usr/bin/env node

/**
 * Script to seed mock messages into the database for a project
 * Usage: node scripts/seed-messages.js <PROJECT_ID> <CLIENT_ID> [SUPABASE_URL] [SUPABASE_ANON_KEY]
 * 
 * Example: node scripts/seed-messages.js 13 <client_id>
 */

import { createClient } from '@supabase/supabase-js'

const args = process.argv.slice(2)
const PROJECT_ID = args[0] || '13'
const CLIENT_ID = args[1]
const SUPABASE_URL = args[2] || process.env.SUPABASE_URL || 'https://muzvxsbjudxshkvpfqgv.supabase.co'
const SUPABASE_ANON_KEY = args[3] || process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im11enZ4c2JqdWR4c2hrdnBmcWd2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMyOTMyODUsImV4cCI6MjA3ODg2OTI4NX0.Dr33eHmk48TEqO9GflkXOUGfclmFYrhO7L69GNhdhls'
const ENGINEER_RECIPIENT_ID = 'google-oauth2|115337292076247507723'

if (!CLIENT_ID) {
  console.error('Error: CLIENT_ID (Auth0 user ID) is required')
  console.error('Usage: node scripts/seed-messages.js <PROJECT_ID> <CLIENT_ID> [SUPABASE_URL] [SUPABASE_ANON_KEY]')
  console.error('   or: node scripts/seed-messages.js <PROJECT_ID> <CLIENT_ID>')
  process.exit(1)
}

console.log(`Seeding messages for project ID ${PROJECT_ID}...`)
console.log(`Supabase URL: ${SUPABASE_URL}`)
console.log(`Client ID: ${CLIENT_ID}`)
console.log('')

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

let successCount = 0
let errorCount = 0

async function createMessage(messageText, senderType) {
  const senderId = senderType === 'client' ? CLIENT_ID : ENGINEER_RECIPIENT_ID
  const recipientId = senderType === 'client' ? ENGINEER_RECIPIENT_ID : CLIENT_ID
  
  const messageData = {
    message: messageText,
    sender_id: senderId,
    recipient_id: recipientId,
    project_id: parseInt(PROJECT_ID, 10)
  }
  
  try {
    const { data, error } = await supabase
      .from('Message')
      .insert(messageData)
      .select()
      .single()
    
    if (error) {
      console.log(`✗ Failed: ${messageText} - ${error.message}`)
      errorCount++
      return false
    } else {
      console.log(`✓ Created: ${messageText}`)
      successCount++
      return true
    }
  } catch (error) {
    console.log(`✗ Failed: ${messageText} - ${error.message}`)
    errorCount++
    return false
  }
}

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

async function seedMessages() {
  console.log('Creating messages...')
  
  // Client message
  await createMessage('Hey! I just pushed the latest changes to the repo. Let me know what you think.', 'client')
  await sleep(1000)
  
  // Engineer message
  await createMessage('Thanks! I\'ll review them shortly and get back to you.', 'engineer')
  await sleep(1000)
  
  // Engineer message
  await createMessage('I\'ve completed the review. Everything looks good!', 'engineer')
  await sleep(1000)
  
  // Client message
  await createMessage('Great! What should we work on next?', 'client')
  await sleep(1000)
  
  // Engineer message
  await createMessage('Great work on the latest feature! I\'ll review it shortly.', 'engineer')
  
  console.log('')
  console.log('=== Summary ===')
  console.log(`✓ Successfully created: ${successCount} messages`)
  console.log(`✗ Failed: ${errorCount} messages`)
  console.log(`Total: ${successCount + errorCount} messages`)
}

seedMessages().catch(error => {
  console.error('Unexpected error:', error)
  process.exit(1)
})

