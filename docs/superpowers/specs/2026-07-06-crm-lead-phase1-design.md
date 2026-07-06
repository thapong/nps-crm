# NP-CRM Lead Phase 1 Design

Date: 2026-07-06
Status: Approved for specification review

## Goal

Turn the existing starter app into the first CRM module for NP-CRM-PRO by adding Lead management.

Phase 1 focuses on the smallest useful CRM slice:

- lead list and detail views
- lead create, edit, and delete
- lead status tracking
- activity logging
- image uploads
- ownership-based visibility

The app should keep the Magento-inspired admin chrome already in the project: orange header, collapsible sidebar, and a dense operational layout.

## Confirmed Scope

Included in phase 1:

- Lead list page at `/dashboard/leads`
- Lead detail page at `/dashboard/leads/[id]`
- Create and edit Lead dialogs
- Delete Lead action with confirmation
- Lead statuses: `New`, `Contacted`, `Qualified`, `Lost`, `Converted`
- Lead activity log types: `Note`, `Call`, `Email`, `Meeting`
- Lead image upload and gallery view
- Search and filter on the list page
- Created-by ownership rules
- Assignee field defaulting to the creator
- Admin access to all leads
- User access only to leads they created
- Team models added as CRM foundation, but not used directly for Lead authorization in phase 1

Not included in phase 1:

- Lead to Customer conversion flow
- Quotation creation flow
- Kanban board view
- Public lead submission form
- Email/SMS automation
- Pipeline forecasting
- Team-based lead routing UI

## Core Product Decisions

These decisions were confirmed during brainstorming:

- `Admin` can see every Lead.
- `User` can see only the Leads they created.
- `createdBy` is the access anchor.
- `assignee` exists as workflow metadata and defaults to the creator.
- `assignee` does not grant visibility by itself in phase 1.
- `Lead` is not linked to Team directly.
- Team support is still added in the schema so the app does not need a structural rewrite later.

That gives us a practical CRM base now without locking the project into a brittle access model.

## Architecture

Use the existing Next.js App Router structure and keep the new CRM code close to the dashboard area.

Recommended route layout:

- `app/(dashboard)/dashboard/leads/page.tsx`
- `app/(dashboard)/dashboard/leads/[id]/page.tsx`
- `app/(dashboard)/dashboard/leads/actions.ts`
- `app/(dashboard)/dashboard/leads/lead-dialogs.tsx`
- `app/(dashboard)/dashboard/leads/activity-form.tsx`
- `app/(dashboard)/dashboard/leads/image-uploader.tsx`

Data access should live in server-only modules such as:

- `lib/leads.ts`
- `lib/validation/leads.ts`
- `lib/auth.ts`
- `lib/prisma.ts`

Suggested split:

- Server Components load the list and detail pages.
- Server Actions handle create, update, delete, and activity creation.
- A dedicated route handler handles multipart image uploads and stores files under the lead-specific upload folder.

The existing admin shell should remain the outer frame. The new `Leads` section should appear in the sidebar alongside the current dashboard items.

## Data Model

Keep the current auth foundation and add CRM tables around it.

### User

Existing auth fields remain intact.

Add relations for CRM ownership:

- `createdLeads Lead[]`
- `assignedLeads Lead[]`

Add team membership support so the project can grow into broader CRM workflows later:

- `teamMemberships TeamMembership[]`

### Team

Team is a foundation model for future CRM expansion.

Minimum fields:

- `id`
- `name`
- `slug`
- `createdAt`
- `updatedAt`

This phase does not use Team in lead authorization.

Relations:

- `teamMemberships TeamMembership[]`

### TeamMembership

Fields:

- `id`
- `teamId`
- `userId`
- `createdAt`

Relations:

- `team`
- `user`

This is the bridge table that gives each user access to multiple teams without linking leads directly to teams.

### Lead

Minimum fields:

- `id` as a string primary key mapped to `lead_number`, generated in a readable format such as `LD-260706001`
- `companyName`
- `contactName`
- `contactPhone`
- `contactEmail`
- `lineId`
- `province`
- `city`
- `address`
- `status` as a Prisma enum with values `NEW`, `CONTACTED`, `QUALIFIED`, `LOST`, `CONVERTED`
- `source`
- `estimatedValue`
- `notes`
- `createdById`
- `assigneeId`
- `createdAt`
- `updatedAt`

Model relations:

- creator relation back to `User`
- assignee relation back to `User`
- activities relation to `LeadActivity`
- images relation to `LeadImage`

### LeadActivity

Fields:

- `id`
- `leadId`
- `type` as a Prisma enum with values `NOTE`, `CALL`, `EMAIL`, `MEETING`
- `description`
- `followUpDate`
- `createdAt`

This table stores a chronological timeline for notes, calls, emails, and meetings.

### LeadImage

Fields:

- `id`
- `leadId`
- `filePath`
- `fileName`
- `createdAt`

Files should be stored under:

- `public/uploads/leads/[leadId]/`

The database stores the public web path for rendering in the UI.

## Authorization

Authorization is ownership-based in phase 1.

Rules:

- `Admin` can list, view, create, edit, and delete all leads.
- `User` can list and view only the leads they created.
- `User` can edit and delete only the leads they created.
- `User` cannot gain access simply because they are assigned to a lead.

This keeps the rules simple and matches the requirement that regular users only see their own records.

Server-side checks must happen in every protected data loader and mutation. UI hiding is not enough.

## UI Design

The CRM should match the existing admin theme rather than introduce a new visual language.

### Leads List Page

The main list page should be operational and dense, not marketing-style.

It should include:

- page title and short action bar
- `Create Lead` button
- search by company or contact
- filters for status, source, assignee, and date
- summary metric tiles for total leads, new leads, contacted leads, and qualified leads
- a table with columns for Lead number, company, contact, status, source, assignee, value, and updated date

Row actions should include:

- view details
- edit
- delete

### Lead Detail Page

The detail page should be split into a clear information layout:

- lead identity and status block
- company and contact details
- location and Line ID
- creator and assignee metadata
- activity timeline
- image gallery
- upload area for new images

The page should make the lead feel like a working record, not a profile card.

### Forms And Dialogs

Create/edit forms should support:

- company name
- contact name
- contact phone
- contact email
- Line ID
- province
- city
- address
- source
- estimated value
- notes
- assignee
- status

Delete actions should always require confirmation.

The current admin shell behavior should remain:

- orange top bar
- collapsible sidebar
- icon-first compact navigation when collapsed
- mobile drawer on small screens

Add a `Leads` navigation item that is visible to authenticated users who can access the module.

## Image Upload Rules

Lead images are part of the phase 1 scope.

Behavior:

- accept common image formats
- store files on disk in the lead-specific folder
- record the saved path in the database
- render uploaded images in a responsive gallery on the detail page
- reject unsupported file types and oversized files with a clear error

The upload flow should be recoverable if one file fails and the rest succeed.

## Error Handling

Expected error states:

- validation errors show field-level messages
- duplicate or conflicting records return a safe form error
- unauthorized access redirects to `/login` or `/dashboard` as appropriate
- file upload errors show a clear upload-specific message
- missing lead records return a not-found state

For Lead access, a user trying to open someone else's record should receive a safe forbidden result rather than leaked data.

## Testing And Verification

Minimum verification for phase 1:

- list page loads for authorized users
- users only see their own leads
- admins see all leads
- create lead works and defaults assignee to creator
- edit lead updates record fields correctly
- delete lead removes the record after confirmation
- activity entries appear in chronological order
- uploaded images appear in the detail gallery
- unauthorized users cannot access other users' leads

Recommended automated coverage:

- validation tests for lead forms
- visibility tests for ownership rules
- helper tests for file path and upload naming logic
- mutation tests for create/edit/activity flows

## Implementation Notes

Before implementation, the team should read the relevant Next.js docs in `node_modules/next/dist/docs/` because this repository uses a newer Next.js version with conventions that can differ from older examples.

Keep the new CRM code small and focused:

- shared data logic in `lib`
- page shells in `app`
- interactive forms in small client components

The phase 1 design should stay stable enough that phase 2 can add conversion, quotations, and broader team workflows without needing a schema rewrite.
