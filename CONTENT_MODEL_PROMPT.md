# Prompt for Generating Lively Content Model

Use this prompt with Claude (or another AI) to generate a comprehensive content model for Lively:

---

**PROMPT:**

Create a comprehensive content model for Lively, a project management and collaboration platform that connects clients with software engineers to build, ship, and maintain products.

Based on the codebase analysis, create a content model document that shows all content types, their fields, data types, relationships, and ownership. Follow the format and style similar to the examples from UX for the Masses (https://www.uxforthemasses.com/resources/example-ux-docs/#content-models).

## Context About Lively

Lively is a SaaS platform where:
- Clients create projects and get matched with engineers
- Projects go through lifecycle stages: queued → assigned → scoped → quoted → approved → in-progress → completed/maintenance
- Clients and engineers collaborate through chat, tasks, files, and releases
- Projects have billing, monitoring, and integration capabilities

## Content Types to Include

### 1. User
- Fields: id (number), auth_zero_user_id (string), auth_zero_email (string), name (string | null), picture (string | null), active_project_id (number | null), role (string | null), created_at (string), updated_at (string)
- Relationships: Owns Projects (one-to-many), Has User Profile (one-to-one)

### 2. User Profile
- Fields: id (number), category (string | null), name (string), company (string), phone_number (string), website (string), bio (string), member_since (string), account_id (string)
- Relationships: Belongs to User (many-to-one)

### 3. Project
- Fields: id (number), owner_id (string), name (string), description (string), requirements (string), existing_link (string | null), preview_link (string | null), specified_launch_date (string | null), estimated_launch_date (string | null), status (string | null), lifecycle_stage (string | null), created_at (string)
- Relationships: Owned by User (many-to-one), Has Assigned Engineer (many-to-one), Has Messages (one-to-many), Has Tasks (one-to-many), Has Files (one-to-many), Has Releases (one-to-many), Has Notifications (one-to-many), Has Invoices (one-to-many), Has Blockers (one-to-many), Has Risks (one-to-many), Has Notes (one-to-many), Has Monitoring Summary (one-to-one)

### 4. Engineer
- Fields: name (string | null), picture (string | null), rating (number), review_count (number), linkedin_profile (string | null), github_profile (string | null)
- Relationships: Assigned to Projects (one-to-many)

### 5. Message
- Fields: id (number), created_at (string), updated_at (string | null), message (string), project_id (number), sender_id (string), recipient_id (string)
- Relationships: Belongs to Project (many-to-one), Has Sender (many-to-one User), Has Recipient (many-to-one User)

### 6. Task
- Fields: id (number), created_at (string), updated_at (string), trello_board_id (string), name (string), description (string | null), category (string: 'feature' | 'enhancement' | 'fix' | 'design' | 'data'), status (string), project_id (number)
- Relationships: Belongs to Project (many-to-one)

### 7. File
- Fields: id (number), created_at (string), updated_at (string), project_id (number), name (string), path (string), download_url (string | null), size (number | null)
- Relationships: Belongs to Project (many-to-one)

### 8. Release
- Fields: id (string), version (string), status ('live' | 'preview' | 'draft' | 'failed' | 'expired'), releaseDate (Date), description (string), releaseNotes (string[]), deployedBy (string), environment ('production' | 'staging' | 'preview'), project_id (number)
- Relationships: Belongs to Project (many-to-one)

### 9. Notification
- Fields: id (number), message (string), project_id (number), marked_read (string | null), created_at (string), updated_at (string), route (string | null)
- Relationships: Belongs to Project (many-to-one)

### 10. Invoice
- Fields: id (string), number (string), status ('paid' | 'pending' | 'failed' | 'draft' | 'open' | 'void'), amount_due (number), amount_paid (number), total (number), currency (string), description (string), created (string), due_date (string), hosted_invoice_url (string | null), invoice_pdf (string | null), line_items (array of {description, amount, category})
- Relationships: Belongs to Project (many-to-one)

### 11. Subscription
- Fields: id (string), status (string), current_period_end (string), items (array of {product_name, category, amount}), open_invoice_url (string | null)
- Relationships: Belongs to User (one-to-one)

### 12. Billing Schema
- Fields: id (number), invoice_title (string), invoice_description (string), frequency ('one-time' | 'monthly'), summary_title (string), active_invoice_id (string | null)
- Relationships: Belongs to Project (many-to-one)

### 13. Integration
- Fields: id (number), key (string), title (string), status (string), description (string), category (string | null), type ('oauth' | 'api_key' | 'username' | null), apiKeyLabel (string | null)
- Relationships: Belongs to Project (many-to-one)

### 14. Blocker
- Fields: id (string), name (string), description (string), impact (string), project_id (number)
- Relationships: Belongs to Project (many-to-one)

### 15. Risk
- Fields: id (number), name (string), description (string), impact (string), probability (string), project_id (number), created_at (string), updated_at (string)
- Relationships: Belongs to Project (many-to-one)

### 16. Note
- Fields: id (number), name (string), author (string), project_id (number), created_at (string), updated_at (string)
- Relationships: Belongs to Project (many-to-one)

### 17. Monitoring Summary
- Fields: title (string), description (string)
- Relationships: Belongs to Project (one-to-one)

## Requirements for the Content Model

1. **Visual Format**: Create a diagram or structured document showing:
   - Each content type as a box/entity
   - Fields listed with their data types
   - Relationships shown with arrows/lines indicating:
     - One-to-many (1:N)
     - Many-to-one (N:1)
     - One-to-one (1:1)
   - Ownership relationships clearly marked

2. **Field Details**: For each field, indicate:
   - Data type (string, number, boolean, date, array, object, null)
   - Whether it's required or optional (nullable)
   - Any constraints or enums (e.g., status values)

3. **Relationships**: Show:
   - Which entities own other entities
   - Foreign key relationships
   - Cardinality (one-to-one, one-to-many, many-to-many)

4. **Content Hierarchy**: Organize content types by:
   - Core entities (User, Project)
   - Project-related content (Messages, Tasks, Files, etc.)
   - Billing-related content
   - System content (Notifications, Integrations)

5. **Additional Context**:
   - Projects have lifecycle stages: queued, assigned, scoped, quoted, approved, in-progress
   - Projects can have health statuses: on-track, at-risk, behind
   - Tasks have categories: feature, enhancement, fix, design, data
   - Releases have environments: production, staging, preview
   - Integrations support different connection types: oauth, api_key, username

## Output Format

Provide the content model in a clear, visual format that can be:
- Used for documentation
- Shared with developers and designers
- Referenced when building new features
- Used for content strategy planning

Include both a visual diagram representation and a detailed text-based breakdown of all content types, fields, and relationships.

---

**END OF PROMPT**
