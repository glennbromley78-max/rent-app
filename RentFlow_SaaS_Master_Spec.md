# RentFlow SaaS – Master Build Specification
Version: 1.0  
Platform: Mobile-first SaaS (iPhone priority)  
Architecture Goal: Multi-tenant, audit-safe rent management with tenant-submitted labeled payments

---

## System Role
Build a production-ready multi-tenant SaaS application called **RentFlow**.

Primary objective:
- Landlord/Admin manages rent schedules and charges  
- Tenants view balances and history  
- Tenants can submit additional payments with custom labels  
- All financial changes remain audit-safe and admin-controlled  

---

## Core Concept
Balance = Total Charges – Approved Payments

Tenant-submitted payments must require Admin approval before affecting balance.

---

## User Roles

### Admin
- Create properties and tenancies
- Set rent amount and frequency
- Generate schedules
- Add one-off charges
- View ledger
- Approve/reject tenant payments
- Generate receipts and statements

### Tenant
- View balance
- View upcoming charges
- View payment history
- Submit payments with custom label
- Upload proof (optional)
- Download receipts

Restrictions:
- Cannot edit approved payments
- Cannot delete submitted payments
- Cannot see other tenants

---

## Data Model (Core Tables)

Organisations  
Users  
Properties  
Tenancies  
ScheduleItems  
Payments  
PaymentAllocations  

---

## Tenant Additional Payment Flow
Tenant submits:
- Amount
- Date
- Custom label
- Optional note
- Optional proof

System:
- Status = PENDING
- No balance change until Admin approval

Admin:
- Approve → FIFO allocation → Generate receipt → Notify tenant

---

## Receipt Format
RCPT-YYYYMMDD-XXXX

Includes:
- Tenant
- Property
- Amount
- Label
- Allocation breakdown
- Balance after payment

Receipts are immutable.

---

## Ledger Logic
Balance = Sum(Charges) – Sum(Approved Payments)

Pending payments displayed separately.

---

## Tenant Mobile Screens
Dashboard  
Payments  
Charges  
Receipts  

---

## Admin Screens
Tenancy overview  
Pending approvals  
Schedule generator  
Add charges  
Ledger view  
Exports  

---

## Notifications
Tenant:
- Due reminders
- Overdue alerts
- Payment approved

Admin:
- Tenant payment submitted

---

## iPhone Calendar Integration
Provide ICS subscription feed:

/tenancies/{id}/calendar.ics

Tenant subscribes once → events appear in Apple Calendar.

---

## Security
- Row-level access
- Audit logs
- Soft deletes
- Signed file URLs

---

## SaaS Billing
Starter  
Pro  
Agency  

Stripe subscription per active tenancy.

---

## MVP Requirements
- Auth (magic link)
- Tenancy setup
- Schedule generator
- Tenant dashboard
- Tenant payment submission with label
- Admin approval
- Receipt generation
- Notifications
- ICS calendar

---

## Acceptance Tests
1. Pending payments do not affect balance  
2. Approval updates balance and generates receipt  
3. Tenant downloads receipt  
4. Overdue reminders trigger  
5. ICS works on iPhone  
6. Tenant isolation enforced  

---

## Tech Recommendations
Backend: Supabase or Firebase  
Storage: Cloud object storage  
Notifications: Push/email  

---

## Product Positioning
Lightweight tenant-landlord system with shared ledger, tenant-labeled payments, admin control, and iPhone calendar sync.
