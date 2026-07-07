# Customer Module Design

## Goal

Build a Customer module for the CRM that can be used as customer master data and is ready for a future Quotation module. The module should support both standalone customer creation and conversion from an existing Lead.

## Scope

The first implementation includes:

- Customer list page at `/dashboard/customers`
- Create, edit, and delete customer records
- Multiple contacts per customer
- Multiple ship-to locations per customer
- Customer fields required for quotation preparation
- Convert Lead to Customer flow
- Sidebar navigation under Settings
- Role-based visibility matching the Leads module

The first implementation does not create quotations yet.

## Access Rules

Customer visibility follows the Leads module:

- `ADMIN` users can view and manage every customer.
- `USER` users can view and manage only customers they created.

All server actions must verify the current session and enforce these rules server-side.

## Data Model

### Customer

Customer stores company or customer master information:

- `id`: generated customer code, for example `CU-YYMMDDXXX`
- `customerType`: `COMPANY`, `INDIVIDUAL`, or `GOVERNMENT`
- `companyName`
- `taxId`
- `branchType`: `HEAD_OFFICE` or `BRANCH`
- `branchCode`
- `branchName`
- `billingAddress`
- `billingProvince`
- `billingCity`
- `billingPostalCode`
- `source`
- `status`: `ACTIVE`, `INACTIVE`, `HOLD`, or `BLACKLIST`
- `paymentTerms`
- `paymentMethod`
- `creditLimit`
- `priceLevel`
- `currency`
- `vatMode`: `EXCLUDED`, `INCLUDED`, or `NO_VAT`
- `withholdingTax`: boolean
- `defaultValidityDays`
- `notes`
- `createdById`
- `assigneeId`
- `convertedFromLeadId`
- timestamps

### CustomerContact

One customer can have many contacts:

- `id`
- `customerId`
- `name`
- `position`
- `department`
- `phone`
- `email`
- `lineId`
- `type`: `PURCHASING`, `ACCOUNTING`, `DELIVERY`, `DECISION_MAKER`, or `OTHER`
- `isPrimary`
- `notes`
- timestamps

Only one contact should be primary per customer at a time.

### CustomerShipTo

One customer can have many ship-to locations:

- `id`
- `customerId`
- `name`
- `contactName`
- `phone`
- `address`
- `province`
- `city`
- `postalCode`
- `isDefault`
- `deliveryInstruction`
- `notes`
- timestamps

Only one ship-to location should be default per customer at a time.

### Lead Relationship

Lead gets an optional `customerId` field.

When a lead is converted:

- Create one Customer from lead company/contact/address fields.
- Create one primary CustomerContact from lead contact fields.
- Create one default CustomerShipTo from lead address fields.
- Set lead status to `CONVERTED`.
- Set `lead.customerId` to the new customer.
- Set `customer.convertedFromLeadId` to the source lead.

If a Lead already has `customerId`, conversion should be blocked.

## Pages And UI

### Customer List

`/dashboard/customers` should match the Leads page style:

- KPI tiles for totals and active customers
- Filters for search, status, assignee, customer type, and source
- Table columns:
  - Customer code
  - Company/customer name
  - Primary contact
  - Tax ID / branch
  - Status
  - Payment terms
  - Assignee
  - Updated
  - Actions
- Create Customer dialog
- Edit Customer dialog
- Delete confirmation

### Customer Detail

`/dashboard/customers/[id]` should show:

- Customer summary
- Quotation defaults
- Billing details
- Contacts section
- Ship-to section
- Notes and audit metadata

Contacts and ship-to records can be managed from the detail page.

### Lead Convert Action

Lead detail should show a convert action when:

- The lead is accessible to the current user.
- The lead is not already linked to a customer.

After conversion, the app should navigate to the new customer detail page.

## Validation

Required customer fields:

- Company/customer name
- Customer type
- Status
- Billing address for quotation-ready records

Required contact fields:

- Contact name
- At least one of phone or email

Required ship-to fields:

- Ship-to name
- Address

Numeric fields:

- `creditLimit` must be zero or greater.
- `defaultValidityDays` must be greater than zero.

## Testing

Add focused coverage for:

- Customer validation
- Customer visibility policy
- Customer code generation
- Lead conversion creates customer, primary contact, and default ship-to
- Lead conversion is blocked if already converted
- User role only sees own customers

Existing test, lint, and production build commands must pass:

- `npm test`
- `npm run lint`
- `npm run build`
