// Script to seed mock tasks from Tasks.tsx into the database for project ID 8

const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:8080';
const PROJECT_ID = 8;
const TRELLO_BOARD_ID = 'trello_board_123';
const AUTH_TOKEN = process.env.AUTH0_TOKEN || '';

// Mock tasks data from Tasks.tsx
const mockLists = [
  {
    id: 'todo',
    name: 'To Do',
    cards: [
      { id: '1', title: 'Implement user authentication', description: 'Set up JWT tokens and login flow', category: 'feature' },
      { id: '2', title: 'Design database schema', description: 'Create ERD and define all tables', category: 'feature' },
      { id: '3', title: 'Set up CI/CD pipeline', description: 'Configure GitHub Actions for automated deployments', category: 'enhancement' },
      { id: '4', title: 'Create API documentation', description: 'Write OpenAPI specs for all endpoints', category: 'content' },
      { id: '5', title: 'Build landing page', description: 'Design and implement homepage with hero section', category: 'design' },
      { id: '6', title: 'Implement file upload feature', description: 'Allow users to upload images and documents', category: 'feature' },
      { id: '7', title: 'Add email notifications', description: 'Integrate SendGrid for transactional emails', category: 'feature' },
      { id: '8', title: 'Create admin dashboard', description: 'Build interface for managing users and content', category: 'feature' },
      { id: '9', title: 'Implement search functionality', description: 'Add full-text search across all content', category: 'feature' },
      { id: '10', title: 'Set up error tracking', description: 'Configure Sentry for production error monitoring', category: 'enhancement' },
      { id: '11', title: 'Design mobile responsive layout', description: 'Ensure all pages work on mobile devices', category: 'design' },
      { id: '12', title: 'Add user profile pages', description: 'Create profile view and edit functionality', category: 'feature' },
      { id: '13', title: 'Implement payment integration', description: 'Set up Stripe for subscription payments', category: 'feature' },
      { id: '14', title: 'Create onboarding flow', description: 'Build welcome tutorial for new users', category: 'design' },
    ],
  },
  {
    id: 'in-progress',
    name: 'In Progress',
    cards: [
      { id: '15', title: 'Build REST API endpoints', description: 'Create CRUD operations for main resources', category: 'feature' },
      { id: '16', title: 'Implement real-time chat', description: 'Add WebSocket support for messaging', category: 'feature' },
      { id: '17', title: 'Create data export feature', description: 'Allow users to download their data as CSV', category: 'feature' },
      { id: '18', title: 'Build analytics dashboard', description: 'Show usage statistics and metrics', category: 'feature' },
      { id: '19', title: 'Implement rate limiting', description: 'Add API throttling to prevent abuse', category: 'enhancement' },
    ],
  },
  {
    id: 'testing',
    name: 'Testing',
    cards: [
      { id: '20', title: 'Write unit tests', description: 'Add Jest tests for all utility functions', category: 'enhancement' },
      { id: '21', title: 'Integration testing', description: 'Test API endpoints with real database', category: 'enhancement' },
      { id: '22', title: 'E2E testing setup', description: 'Configure Playwright for browser testing', category: 'enhancement' },
      { id: '23', title: 'Performance testing', description: 'Load test API endpoints under stress', category: 'enhancement' },
      { id: '24', title: 'Security audit', description: 'Review code for vulnerabilities and best practices', category: 'fix' },
      { id: '25', title: 'Accessibility testing', description: 'Ensure WCAG compliance for all pages', category: 'enhancement' },
    ],
  },
  {
    id: 'done',
    name: 'Done',
    cards: [
      { id: '26', title: 'Project initialization', description: 'Set up repository and basic project structure', category: 'feature' },
      { id: '27', title: 'Environment configuration', description: 'Configure dev, staging, and production environments', category: 'enhancement' },
      { id: '28', title: 'Initial design mockups', description: 'Created wireframes for all major features', category: 'design' },
      { id: '29', title: 'Database setup', description: 'Created initial migrations and seed data', category: 'feature' },
      { id: '30', title: 'Deployment pipeline', description: 'Set up automated deployments to production', category: 'enhancement' },
      { id: '31', title: 'Logo and branding', description: 'Finalized company logo and color scheme', category: 'design' },
    ],
  },
];

// Map list ID to status
const statusMap = {
  'todo': 'To Do',
  'in-progress': 'In Progress',
  'testing': 'Testing',
  'done': 'Done'
};

// Map category to API format (capitalize first letter)
const categoryMap = {
  'feature': 'Feature',
  'enhancement': 'Enhancement',
  'fix': 'Fix',
  'design': 'Design',
  'content': 'Content'
};

async function createTask(task, listId) {
  const status = statusMap[listId] || 'To Do';
  const category = categoryMap[task.category] || task.category;
  
  const payload = {
    trello_board_id: TRELLO_BOARD_ID,
    name: task.title,
    description: task.description || '',
    category: category,
    status: status
  };

  try {
    const response = await fetch(`${API_BASE_URL}/api/projects/${PROJECT_ID}/tasks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${AUTH_TOKEN}`
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || data.detail || `Failed to create task: ${task.title}`);
    }

    console.log(`✓ Created task: ${task.title} (${status})`);
    return data;
  } catch (error) {
    console.error(`✗ Failed to create task "${task.title}":`, error.message);
    throw error;
  }
}

async function seedAllTasks() {
  if (!AUTH_TOKEN) {
    console.error('Error: AUTH0_TOKEN environment variable is required');
    console.log('Usage: AUTH0_TOKEN=<your_token> node scripts/seed-tasks.js');
    process.exit(1);
  }

  console.log(`Seeding tasks for project ID ${PROJECT_ID}...`);
  console.log(`API Base URL: ${API_BASE_URL}`);
  console.log(`Trello Board ID: ${TRELLO_BOARD_ID}\n`);

  let successCount = 0;
  let errorCount = 0;

  for (const list of mockLists) {
    console.log(`\nProcessing ${list.name} list (${list.cards.length} tasks)...`);
    
    for (const card of list.cards) {
      try {
        await createTask(card, list.id);
        successCount++;
        // Small delay to avoid overwhelming the API
        await new Promise(resolve => setTimeout(resolve, 100));
      } catch (error) {
        errorCount++;
      }
    }
  }

  console.log(`\n=== Summary ===`);
  console.log(`✓ Successfully created: ${successCount} tasks`);
  console.log(`✗ Failed: ${errorCount} tasks`);
  console.log(`Total: ${successCount + errorCount} tasks`);
}

// Run the script
seedAllTasks().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});

