#!/usr/bin/env node

/**
 * Script to send a message from the engineer's perspective to a project
 * Usage: node scripts/send-engineer-message.js <PROJECT_ID> <MESSAGE_TEXT>
 * 
 * Example: node scripts/send-engineer-message.js 13 "Hello! I've reviewed your project and it looks great!"
 */

import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://muzvxsbjudxshkvpfqgv.supabase.co'
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im11enZ4c2JqdWR4c2hrdnBmcWd2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMyOTMyODUsImV4cCI6MjA3ODg2OTI4NX0.Dr33eHmk48TEqO9GflkXOUGfclmFYrhO7L69GNhdhls'
const ENGINEER_ID = 'google-oauth2|115337292076247507723'

// Get command line arguments
const args = process.argv.slice(2)

if (args.length < 2) {
  console.error('Error: Missing required arguments')
  console.error('Usage: node scripts/send-engineer-message.js <PROJECT_ID> <MESSAGE_TEXT>')
  console.error('Example: node scripts/send-engineer-message.js 13 "Hello! I\'ve reviewed your project."')
  process.exit(1)
}

const projectId = parseInt(args[0], 10)
const messageText = args.slice(1).join(' ') // Join all remaining args as message text

if (isNaN(projectId)) {
  console.error('Error: PROJECT_ID must be a valid number')
  process.exit(1)
}

if (!messageText.trim()) {
  console.error('Error: MESSAGE_TEXT cannot be empty')
  process.exit(1)
}

// Initialize Supabase client
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

async function sendEngineerMessage() {
  try {
    console.log(`Fetching project ${projectId}...`)
    
    // Get the project to retrieve owner_id
    const { data: project, error: projectError } = await supabase
      .from('Project')
      .select('id, owner_id, name')
      .eq('id', projectId)
      .single()

    if (projectError) {
      console.error('Error fetching project:', projectError.message)
      process.exit(1)
    }

    if (!project) {
      console.error(`Error: Project with ID ${projectId} not found`)
      process.exit(1)
    }

    console.log(`Found project: "${project.name}" (ID: ${project.id})`)
    console.log(`Owner ID: ${project.owner_id}`)
    console.log(`Sending message from engineer (${ENGINEER_ID}) to owner (${project.owner_id})...`)

    // Send message from engineer to project owner
    const { data: message, error: messageError } = await supabase
      .from('Message')
      .insert({
        message: messageText,
        project_id: projectId,
        sender_id: ENGINEER_ID,
        recipient_id: project.owner_id,
      })
      .select()
      .single()

    if (messageError) {
      console.error('Error sending message:', messageError.message)
      process.exit(1)
    }

    console.log('✓ Message sent successfully!')
    console.log(`  Message ID: ${message.id}`)
    console.log(`  Sent at: ${new Date(message.created_at).toLocaleString()}`)
    console.log(`  Message: "${messageText}"`)

  } catch (error) {
    console.error('Unexpected error:', error)
    process.exit(1)
  }
}

sendEngineerMessage()

