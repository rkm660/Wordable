#!/usr/bin/env node

/**
 * Script to seed ProjectProperty table with monitoring services for a project
 * Usage: node scripts/seed-monitoring-props.js [PROJECT_ID]
 * 
 * Example: node scripts/seed-monitoring-props.js 19
 */

import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://muzvxsbjudxshkvpfqgv.supabase.co'
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im11enZ4c2JqdWR4c2hrdnBmcWd2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMyOTMyODUsImV4cCI6MjA3ODg2OTI4NX0.Dr33eHmk48TEqO9GflkXOUGfclmFYrhO7L69GNhdhls'

// Get command line arguments
const args = process.argv.slice(2)
const projectId = args.length > 0 ? parseInt(args[0], 10) : 19

if (isNaN(projectId)) {
  console.error('Error: PROJECT_ID must be a valid number')
  process.exit(1)
}

// Initialize Supabase client
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

// Monitoring services based on mockServices from Monitoring.tsx
const monitoringServices = [
  {
    title: 'App & Website',
    description: 'Core application functionality',
    status: 'All Systems Normal',
  },
  {
    title: 'Payments',
    description: 'Processing payments and subscriptions',
    status: 'All Systems Normal',
  },
  {
    title: 'Login & Security',
    description: 'User authentication and account access',
    status: 'All Systems Normal',
  },
  {
    title: 'Notifications',
    description: 'Email and SMS notifications',
    status: 'All Systems Normal',
  },
  {
    title: 'Real-time Updates',
    description: 'Live chat and real-time features',
    status: 'Some Issues',
  },
  {
    title: 'File Uploads',
    description: 'Uploading and managing files',
    status: 'All Systems Normal',
  },
]

async function seedMonitoringProperties() {
  try {
    console.log(`Seeding ProjectProperty (monitoring) for project ID ${projectId}...`)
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

    // Insert monitoring services
    const propertiesToInsert = monitoringServices.map((service) => ({
      project_id: projectId,
      category: 'monitoring',
      mappings: {
        title: service.title,
        description: service.description,
        status: service.status,
      },
    }))

    // Add monitoring summary row
    propertiesToInsert.push({
      project_id: projectId,
      category: 'monitoring_summary',
      mappings: {
        title: 'All Systems Operational',
        description: 'All systems are operational and functioning correctly',
      },
    })

    const { data: insertedProperties, error: insertError } = await supabase
      .from('ProjectProperty')
      .insert(propertiesToInsert)
      .select()

    if (insertError) {
      console.error('Error inserting ProjectProperty:', insertError.message)
      process.exit(1)
    }

    console.log('✓ Successfully inserted ProjectProperty records:')
    insertedProperties.forEach((prop, index) => {
      console.log(`  ${index + 1}. ${prop.mappings.title} - ${prop.mappings.status}`)
    })
    console.log('')
    console.log(`Total: ${insertedProperties.length} properties created`)

  } catch (error) {
    console.error('Unexpected error:', error)
    process.exit(1)
  }
}

seedMonitoringProperties()

