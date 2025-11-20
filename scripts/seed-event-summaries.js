#!/usr/bin/env node

/**
 * Script to seed EventSummary table for a project
 * Queries ProjectProperty to get the correct type IDs for monitoring services
 * Usage: node scripts/seed-event-summaries.js [PROJECT_ID]
 * 
 * Example: node scripts/seed-event-summaries.js 18
 */

import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://muzvxsbjudxshkvpfqgv.supabase.co'
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im11enZ4c2JqdWR4c2hrdnBmcWd2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMyOTMyODUsImV4cCI6MjA3ODg2OTI4NX0.Dr33eHmk48TEqO9GflkXOUGfclmFYrhO7L69GNhdhls'

// Get command line arguments
const args = process.argv.slice(2)
const projectId = args.length > 0 ? parseInt(args[0], 10) : 18

if (isNaN(projectId)) {
  console.error('Error: PROJECT_ID must be a valid number')
  process.exit(1)
}

// Initialize Supabase client
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

async function seedEventSummaries() {
  try {
    console.log(`Seeding EventSummary for project ID ${projectId}...`)
    console.log(`Supabase URL: ${SUPABASE_URL}`)
    console.log('')

    // Verify project exists
    const { data: project, error: projectError } = await supabase
      .from('Project')
      .select('id, name')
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
    console.log('')

    // Query ProjectProperty for monitoring services
    const { data: projectProperties, error: propertiesError } = await supabase
      .from('ProjectProperty')
      .select('id, category, mappings')
      .eq('project_id', projectId)
      .eq('category', 'monitoring')

    if (propertiesError) {
      console.error('Error fetching ProjectProperty:', propertiesError.message)
      process.exit(1)
    }

    if (!projectProperties || projectProperties.length === 0) {
      console.error(`Error: No ProjectProperty records found for project ${projectId} with category 'monitoring'`)
      console.error('Please run seed-project-properties.js first to create monitoring services')
      process.exit(1)
    }

    console.log(`Found ${projectProperties.length} monitoring services:`)
    projectProperties.forEach((prop) => {
      console.log(`  - ID ${prop.id}: ${prop.mappings.title || prop.mappings.name || 'Unknown'}`)
    })
    console.log('')

    // Generate event summaries for the last 30 days
    const eventSummaries = []
    const now = new Date()
    const daysToGenerate = 30

    for (let i = 0; i < daysToGenerate; i++) {
      const date = new Date(now)
      date.setDate(date.getDate() - i)
      const dateString = date.toISOString().split('T')[0] // YYYY-MM-DD format

      // For each ProjectProperty, create an event summary
      for (const prop of projectProperties) {
        // Generate realistic success/error counts
        // Operational services: mostly success, few errors
        // Degraded services: more errors
        const isDegraded = prop.mappings.status === 'Some Issues'
        const baseSuccess = isDegraded ? 15 : 25
        const baseError = isDegraded ? 2 : 0

        // Add some variation
        const successVariation = Math.floor(Math.random() * 10) - 5
        const errorVariation = Math.floor(Math.random() * 3)

        const successCount = Math.max(0, baseSuccess + successVariation)
        const errorCount = Math.max(0, baseError + errorVariation)

        // Skip some days randomly (not every service has events every day)
        if (Math.random() > 0.1) {
          eventSummaries.push({
            project_id: projectId,
            type: prop.id, // ProjectProperty.id
            date: dateString,
            success_count: successCount,
            error_count: errorCount,
          })
        }
      }
    }

    console.log(`Generating ${eventSummaries.length} event summaries...`)
    console.log('')

    // Insert in batches to avoid overwhelming the database
    const batchSize = 50
    let insertedCount = 0
    let errorCount = 0

    for (let i = 0; i < eventSummaries.length; i += batchSize) {
      const batch = eventSummaries.slice(i, i + batchSize)
      
      const { data: inserted, error: insertError } = await supabase
        .from('EventSummary')
        .insert(batch)
        .select()

      if (insertError) {
        console.error(`Error inserting batch ${Math.floor(i / batchSize) + 1}:`, insertError.message)
        errorCount += batch.length
      } else {
        insertedCount += inserted.length
        console.log(`  Inserted batch ${Math.floor(i / batchSize) + 1}: ${inserted.length} records`)
      }
    }

    console.log('')
    console.log('=== Summary ===')
    console.log(`✓ Successfully inserted: ${insertedCount} event summaries`)
    if (errorCount > 0) {
      console.log(`✗ Failed: ${errorCount} event summaries`)
    }
    console.log(`Total: ${eventSummaries.length} event summaries processed`)

  } catch (error) {
    console.error('Unexpected error:', error)
    process.exit(1)
  }
}

seedEventSummaries()

