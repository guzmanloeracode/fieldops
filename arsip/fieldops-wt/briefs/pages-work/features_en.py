import json
def m(t,d): return {"title":t,"description":d}
src=json.load(open("messages/en/features.json"))
cta_default={"title":"See it with your own jobs in mind","lead":"Sign in to the live demo as a dispatcher, technician or owner, or book a walkthrough shaped around how your team works."}
data={
"related":"Related features",
"hub":{
 "meta":src["hub"]["meta"],
 "eyebrow":"Features",
 "title":"Everything your field service team runs on",
 "lead":"FieldOps covers the whole job: the request, the schedule, the visit, the paperwork and the payment. One app for the office, a phone-friendly workspace for technicians and a portal for your customers.",
 "areasTitle":"Four parts of the day, one app",
 "areas":{
  "dispatch":{"title":"Scheduling and dispatch","body":"A live board with one lane per technician, conflict checks and SLA deadlines on every job.","more":"Explore dispatch"},
  "mobile":{"title":"Technician workspace","body":"My day, checklists, photos, signatures and time tracking, in the phone's browser.","more":"Explore the technician app"},
  "ai":{"title":"AI with a person in charge","body":"Drafts jobs from requests, answers questions about your operation and writes service reports.","more":"Explore AI"},
  "payments":{"title":"Quotes, invoices and payments","body":"Quotes approved online, invoices that fill themselves in, card payments and reminders.","more":"Explore payments"}
 },
 "moreTitle":"Also included",
 "moreLead":"The rest of what a service business needs day to day, in the same app and the same API.",
 "more":{
  "customers":{"title":"Customers, sites and equipment","body":"Contacts, service addresses and every unit with its warranty status and service history."},
  "sla":{"title":"SLA policies","body":"Response and resolution targets per priority, in business hours or calendar time, with at-risk alerts."},
  "portal":{"title":"Customer portal","body":"Customers request service with photos, follow their jobs, approve quotes and pay invoices."},
  "notifications":{"title":"Notifications and live updates","body":"In-app and email alerts per person and event, and a board that updates within seconds."},
  "dashboard":{"title":"Dashboard and reports","body":"KPIs against the previous period, SLA compliance, revenue and a CSV download for every report."},
  "approvals":{"title":"Parts and expenses","body":"Requests with receipt photos, approval thresholds and an approvals inbox with bulk decisions."},
  "plans":{"title":"Maintenance plans","body":"Recurring visits that create their jobs ahead of time, with month ends that never drift."},
  "audit":{"title":"Audit log","body":"Every change with who made it and the values before and after, written by the database itself."},
  "roles":{"title":"Roles and organizations","body":"Owner, admin, dispatcher and technician roles, and several organizations per person."},
  "languages":{"title":"English and Bahasa Indonesia","body":"The app, the portal, emails and PDFs in either language, per person and per customer."},
  "api":{"title":"REST API and webhooks","body":"OpenAPI 3.1, API keys with scopes, rate limits, signed webhooks and an MCP server."},
  "selfHosted":{"title":"Self-hosted with Docker Compose","body":"Run the whole stack on your own server. The code is open source under the MIT license."}
 },
 "shotAlt":"The FieldOps dashboard with KPIs against the previous period and charts of jobs and SLA compliance",
 "cta":cta_default
},
"dispatch":{
 "meta":src["dispatch"]["meta"],
 "eyebrow":"Scheduling and dispatch",
 "title":"A dispatch board that keeps up with the day",
 "lead":"Drag jobs from the queue onto a technician's lane, catch conflicts before you commit, and watch the board update as your team works.",
 "heroAlt":"The dispatch board: a day view with one lane per technician and the unscheduled jobs queue",
 "sections":{
  "board":{"title":"Day and week, one lane per technician","body":"Every technician's visits sit on a timeline, with the unscheduled queue alongside. Drag to schedule, move, reassign or resize a visit. Every drag has a keyboard equivalent, and each move is announced to screen readers.","points":["Day and week views","Several technicians per job, with a lead","A map tab with the day's visits by status"],"alt":"The dispatch board with the sidebar collapsed, showing technician lanes across the day"},
  "conflicts":{"title":"Conflicts caught before they cost a visit","body":"Each change is checked for overlapping visits, working hours, time off and missing skills. A dispatcher can still override a conflict with a reason, and the reason stays in the job's timeline.","points":["Working hours, skills and time off per person","Overrides kept with their reason","The API returns the same conflicts as the board"],"alt":"A job page with its status, schedule, SLA deadlines and timeline"},
  "sla":{"title":"SLA deadlines on every job","body":"Set response and resolution targets per priority, counted in business hours or calendar time. A job turns at risk when 75% of its window is used, a monitor checks every five minutes, and time on hold waiting for the customer pauses the clock.","points":["On track, at risk, breached and met, on the board and the jobs list","Alerts raised once per job and target","Filter the jobs list by SLA state"],"alt":"SLA policy settings with response and resolution targets for each priority"},
  "live":{"title":"Everyone sees the same board","body":"Changes show up on the board, the Today view and the notification bell within seconds, for everyone signed in. Notifications go out in the app and by email, and each person chooses which events reach them.","points":["Job assigned or rescheduled, new portal request, SLA at risk or breached","Per-person settings for each event and channel","A daily digest for owners at 07:00 local time"],"alt":"The notifications page with unread notifications about assignments and SLA risks"},
  "jobs":{"title":"Jobs that keep their history","body":"Numbered jobs move through a status lifecycle with reasons where they matter. Notes, photos and documents, the timeline, saved views, bulk changes and CSV export are all on the jobs list and the job page.","points":["Saved views, personal or shared with the team","Bulk assign and status changes","A command palette with Ctrl K or ⌘ K"],"alt":"The jobs list with filters, saved views and SLA badges"}
 },
 "steps":{"title":"How it works","items":[
  {"title":"A request comes in","body":"From the office, the customer portal or the API, with the SLA deadlines set from its priority."},
  {"title":"Drag it onto a lane","body":"FieldOps checks overlaps, working hours, time off and skills before the visit is booked."},
  {"title":"The technician gets it","body":"It appears on their My day and they're notified in the app and by email."},
  {"title":"Track it to done","body":"Status, SLA badges and the board update live until the job is completed."}
 ]},
 "cta":{"title":"Try the board as a dispatcher","lead":"The live demo signs you in with one click. Drag a job, trigger a conflict and see what your technicians see."}
},
"mobile":{
 "meta":src["mobile"]["meta"],
 "eyebrow":"Technician workspace",
 "title":"A technician workspace that fits in a pocket",
 "lead":"Technicians run their day from the phone's browser today: the next visit first, one-tap status changes, checklists, photos and the customer's signature. A native app with offline mode is in development.",
 "today":"Works in the phone's browser today",
 "sections":{
  "myDay":{"title":"My day, with the next visit first","body":"Today's visits in order, the current one on top with directions and the job a tap away. A sticky action bar keeps the next step under the thumb.","points":["One-tap en route, start and complete","Directions and the customer's address","The visit window and site notes up front"],"alt":"My day on a phone: the visit in progress with Directions and Open job, then the rest of today's visits"},
  "onSite":{"title":"Everything on site in one page","body":"Checklists come from service-type templates: checkboxes, readings with units, text and photo items. Add photos with the camera and collect a drawn or typed customer signature. Your organization can require a signature before a job is completed.","points":["Checklist templates per service type","Camera capture for photos","Drawn or typed signatures"],"alt":"A job on a phone with its checklist, photos and the customer's signature"},
  "time":{"title":"Time recorded from the work itself","body":"Travel and work time come from status changes: en route, started, completed. A technician or dispatcher can correct an entry with a reason, and the labor lines on the invoice use the recorded time.","points":["Travel and work time per technician","Corrections kept with their reason","Labor billed from recorded time, rounded up to the quarter hour"],"alt":"A job page with its timeline of status changes"},
  "parts":{"title":"Parts and expenses from the field","body":"Request a part or an expense with a photo of the receipt. Small amounts approve themselves; larger ones go to a dispatcher or an owner, by the thresholds you set.","points":["Auto-approval below a threshold","An approvals inbox with bulk decisions","Approved parts flow onto the invoice"],"alt":"The approvals inbox with part and expense requests waiting for a decision"}
 },
 "native":{"label":"Native app: in development","title":"The FieldOps mobile app","body":"A native app for technicians is being built with Expo, Android first. It adds an offline mode that queues actions and syncs them later, push notifications for assignments and changes, and a location stamp on status changes when the technician allows it. It uses the same API as the web app. It isn't released yet, so there's nothing to install today."},
 "steps":{"title":"How a visit goes","items":[
  {"title":"Open My day","body":"The next visit is on top, with the address, window and site notes."},
  {"title":"Tap en route","body":"Travel time starts and the office sees the status change live."},
  {"title":"Work the checklist","body":"Readings, photos and notes go straight onto the job."},
  {"title":"Sign and complete","body":"The customer signs, the job completes and the service report is drafted."}
 ]},
 "cta":{"title":"See My day as a technician","lead":"Open the live demo on your phone and sign in as a technician with one click."}
},
"ai":{
 "meta":src["ai"]["meta"],
 "eyebrow":"AI for field service",
 "title":"AI that does the paperwork, with a person in charge",
 "lead":"FieldOps uses Claude to draft jobs from customer requests, answer questions about your operation and write service reports. Someone on your team reviews every suggestion before it counts.",
 "sections":{
  "intake":{"title":"Smart intake from messages and photos","body":"Draft with AI turns a customer's message and up to three photos into a draft job: service type, priority with a reason, checklist suggestions, duration and questions to ask. Fields the model isn't sure about are flagged, and requests from the customer portal wait for a dispatcher to review them.","points":["Suggestions side by side with the request","Apply some, all or none","Questions to ask the customer"],"alt":"A portal request with the AI's suggested title, service type, priority and checklist next to the customer's request"},
  "ask":{"title":"Ask FieldOps","body":"Ask about jobs, SLA risks, technician capacity, customers, pending approvals and, for owners and admins, revenue. Answers stream in with every lookup shown and every job linked. Seven read-only tools work inside your organization and your role; technicians only reach their own jobs.","points":["Ctrl J or ⌘ J from anywhere in the app","Answers in the language of the question","Conversations are private and kept 30 days"],"alt":"Ask FieldOps answering a question about jobs at risk, with the lookups it made"},
  "reports":{"title":"Service reports written for the customer","body":"Completing a job creates a draft report from the checklist, readings, notes for the customer and parts used. With AI on, Claude writes it in the customer's language; someone reviews it and sends it. Internal notes never reach the model, and a draft never overwrites someone's edits.","points":["A branded PDF with a link valid for 30 days","In the customer's language","Reviewed before it's sent"],"alt":"A service report ready for review, with the work done, readings and parts used"},
  "mcp":{"title":"Bring FieldOps to your own AI tools","body":"The MCP server at /api/mcp offers the same seven read-only tools to Claude and other MCP clients. Connect with an API key; the key acts within its owner's role and scope.","points":["Read-only tools only","API keys with read or write scope and an expiry","Every request rate-limited and logged"],"alt":"The API keys settings page with a new key and the setup for MCP clients"}
 },
 "guardrails":{"title":"Guardrails, not just prompts","items":[
  {"title":"Optional","body":"AI has an on/off switch and a monthly quota. Without an API key it shows as not configured, and every manual flow still works."},
  {"title":"Reviewed by a person","body":"Drafts are suggestions. A dispatcher confirms intake, and someone sends each service report."},
  {"title":"Read-only answers","body":"Ask FieldOps and the MCP server can look things up but can't change anything."},
  {"title":"Data stays data","body":"Record contents are passed to the model as data, so a customer's text can't steer the answer. Internal notes stay out of reports."},
  {"title":"Within your role","body":"Every tool runs with your organization and your role, at most 8 lookups per question and 50 rows each."},
  {"title":"Logged","body":"Usage is logged per call, and rate limits answer with standard RateLimit headers."}
 ]},
 "steps":{"title":"How intake works","items":[
  {"title":"A request arrives","body":"From the portal with photos, or typed in by the office."},
  {"title":"AI drafts the job","body":"Service type, priority, checklist, duration and questions, with uncertain fields flagged."},
  {"title":"A dispatcher reviews","body":"Apply the suggestions that fit, change the rest."},
  {"title":"Confirm and schedule","body":"The job joins the queue with its SLA deadlines."}
 ]},
 "cta":{"title":"See the AI drafts in the demo","lead":"The demo's portal requests come with AI drafts to review. Sign in as a dispatcher and open one."}
},
"payments":{
 "meta":src["payments"]["meta"],
 "eyebrow":"Quotes, invoices and payments",
 "title":"From approved quote to paid invoice",
 "lead":"Send quotes customers approve online, turn finished jobs into invoices with the time and parts already on them, and take card payments through Stripe.",
 "sections":{
  "quotes":{"title":"Quotes customers approve themselves","body":"Lines for services, labor, parts and fees, each with its tax rate, plus a discount and a validity date. Customers approve or decline in the portal, and an approval creates the job with the quote's lines.","points":["A catalog of parts and fees with SKUs, prices and costs","Revise a sent quote or duplicate a decided one","Office roles notified of every decision"],"alt":"A quote with service, labor and part lines, tax and totals"},
  "invoices":{"title":"Invoices that fill themselves in","body":"Draft an invoice from a completed job: the service or the approved quote's lines, labor per technician from recorded time, and approved parts at cost plus markup. Numbers run without gaps each year, and totals are exact to the cent.","points":["A part is billed on one invoice only","Void drafts and unpaid invoices with a reason","Payments recorded by hand send a receipt"],"alt":"An issued invoice with labor, parts, payments and the balance due"},
  "pay":{"title":"Online payments and reminders","body":"Customers pay the balance by card through Stripe Checkout, and a signed webhook records each payment once, however often it arrives. Overdue reminders go out 3, 7 and 14 days after the due date. Without Stripe, the portal shows your bank transfer instructions.","points":["Pay now in the customer portal","Payment links staff can copy and send","Owners notified when a payment arrives"],"alt":"The customer portal's billing page with an unpaid invoice and a Pay now button"},
  "pdfs":{"title":"Branded PDFs in two languages","body":"Quotes, invoices and service reports come out as PDFs with your letterhead and brand color, labels in English or Bahasa Indonesia, page numbers, and PAID or VOID stamps."},
  "revenue":{"title":"Revenue at a glance","body":"Owners and admins see invoiced, collected, receivables and overdue against the previous period, with a trend chart and CSV downloads.","points":["Revenue next to jobs and SLA on the dashboard","Quotes and invoices listed on each job and customer"],"alt":"The dashboard with revenue figures against the previous period"}
 },
 "demoNote":{"label":"About the demo","body":"The public demo uses a simulated checkout, clearly labeled as a test, so no card is ever charged. Your own installation switches to Stripe once you add your Stripe keys."},
 "steps":{"title":"How money moves","items":[
  {"title":"Send a quote","body":"Built from the catalog, emailed to the customer's contact."},
  {"title":"The customer approves","body":"In the portal, and the job is created from the quote."},
  {"title":"Complete and invoice","body":"Labor and parts are already on the draft invoice."},
  {"title":"Get paid","body":"By card or bank transfer, with a receipt and reminders when it's late."}
 ]},
 "cta":{"title":"Follow a quote to payment in the demo","lead":"Sign in as the owner or as a demo customer, approve a quote and pay a test invoice."}
}
}
json.dump(data,open("messages/en/features.json","w"),ensure_ascii=False,indent=2)
open("messages/en/features.json","a").write("\n")
