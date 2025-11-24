#!/usr/bin/env node

/**
 * Script to seed ProjectProperty table with integrations for a project
 * Usage: node scripts/seed-integrations-props.js [PROJECT_ID]
 * 
 * Example: node scripts/seed-integrations-props.js 19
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

// Integrations based on mockIntegrations from Integrations.tsx
const integrations = [
  {
    category: 'Payments',
    title: 'Stripe',
    description: 'Accept payments and manage subscriptions',
    status: 'connected',
    type: 'oauth',
    key: '',
    icon: 'CreditCardIcon',
    color: 'bg-indigo-500',
  },
  {
    category: 'Security',
    title: 'Auth0',
    description: 'Secure user login and authentication',
    status: 'connected',
    type: 'oauth',
    key: '',
    icon: 'ShieldCheckIcon',
    color: 'bg-green-500',
  },
  {
    category: 'AI & Automation',
    title: 'OpenAI',
    description: 'AI-powered features and smart automation',
    status: 'not_connected',
    type: 'api_key',
    key: '',
    icon: 'SparklesIcon',
    color: 'bg-emerald-500',
    apiKeyLabel: 'API Key',
  },
  {
    category: 'Calendar',
    title: 'Google Calendar',
    description: 'Sync events and schedule meetings',
    status: 'not_connected',
    type: 'oauth',
    key: '',
    icon: 'CalendarIcon',
    color: 'bg-blue-500',
  },
  {
    category: 'Communication',
    title: 'SendGrid',
    description: 'Send transactional emails and notifications',
    status: 'connected',
    type: 'api_key',
    key: '',
    icon: 'EnvelopeIcon',
    color: 'bg-teal-500',
    apiKeyLabel: 'API Key',
  },
  {
    category: 'Communication',
    title: 'Twilio',
    description: 'Send SMS messages and notifications',
    status: 'not_connected',
    type: 'api_key',
    key: '',
    icon: 'ChatBubbleLeftRightIcon',
    color: 'bg-red-500',
    apiKeyLabel: 'Account SID',
  },
  {
    category: 'Communication',
    title: 'Slack',
    description: 'Get notifications in your Slack workspace',
    status: 'not_connected',
    type: 'oauth',
    key: '',
    icon: 'ChatBubbleLeftRightIcon',
    color: 'bg-purple-500',
  },
  {
    category: 'Infrastructure',
    title: 'AWS',
    description: 'Cloud storage and hosting services',
    status: 'connected',
    type: 'api_key',
    key: '',
    icon: 'CloudIcon',
    color: 'bg-orange-500',
    apiKeyLabel: 'Access Key',
  },
  {
    category: 'Development',
    title: 'GitHub',
    description: 'Connect your code repository',
    status: 'not_connected',
    type: 'api_key',
    key: '',
    icon: 'LinkIcon',
    color: 'bg-gray-800',
    apiKeyLabel: 'Personal Access Token',
  },
  {
    category: 'Development',
    title: 'Jira',
    description: 'Track issues and project management',
    status: 'not_connected',
    type: 'username',
    key: '',
    icon: 'LinkIcon',
    color: 'bg-blue-600',
    apiKeyLabel: 'Username',
  },
]

async function seedIntegrationsProperties() {
  try {
    console.log(`Seeding ProjectProperty (integrations) for project ID ${projectId}...`)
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

    // Insert integrations
    const propertiesToInsert = integrations.map((integration) => ({
      project_id: projectId,
      category: 'integrations',
      mappings: {
        category: integration.category,
        title: integration.title,
        description: integration.description,
        status: integration.status,
        type: integration.type,
        key: integration.key,
        icon: integration.icon,
        color: integration.color,
        ...(integration.apiKeyLabel && { apiKeyLabel: integration.apiKeyLabel }),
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
      console.log(`  ${index + 1}. ${prop.mappings.title} (${prop.mappings.category}) - ${prop.mappings.status}`)
    })
    console.log('')
    console.log(`Total: ${insertedProperties.length} properties created`)

  } catch (error) {
    console.error('Unexpected error:', error)
    process.exit(1)
  }
}

seedIntegrationsProperties()

