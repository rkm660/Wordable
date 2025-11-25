#!/usr/bin/env node

/**
 * Script to seed ProjectProperty table with billing items for a project
 * Usage: node scripts/seed-billing-props.js [PROJECT_ID]
 * 
 * Example: node scripts/seed-billing-props.js 19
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

// Billing items
const billingItems = [
  {
    item_category: 'Platform Services',
    item_title: 'Database',
    item_price: 25.00,
  },
  {
    item_category: 'Platform Services',
    item_title: 'Authentication',
    item_price: 15.00,
  },
  {
    item_category: 'Platform Services',
    item_title: 'Hosting',
    item_price: 50.00,
  },
  {
    item_category: 'Platform Services',
    item_title: 'Billing Service',
    item_price: 10.00,
  },
  {
    item_category: 'Engineering & Support',
    item_title: 'Engineering & Support',
    item_price: 250.00,
  },
]

async function seedBillingProperties() {
  try {
    console.log(`Seeding ProjectProperty (billing) for project ID ${projectId}...`)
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

    // Insert billing items
    const propertiesToInsert = billingItems.map((item) => ({
      project_id: projectId,
      category: 'billing',
      mappings: {
        item_category: item.item_category,
        item_title: item.item_title,
        item_price: item.item_price,
      },
    }))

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
      console.log(`  ${index + 1}. ${prop.mappings.item_category} - ${prop.mappings.item_title}: $${prop.mappings.item_price.toFixed(2)}`)
    })
    console.log('')
    console.log(`Total: ${insertedProperties.length} properties created`)

  } catch (error) {
    console.error('Unexpected error:', error)
    process.exit(1)
  }
}

seedBillingProperties()

