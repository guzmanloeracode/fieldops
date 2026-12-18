import json
src=json.load(open("messages/en/useCases.json"))
def it(title,body): return {"title":title,"body":body}
data={
"labels":{"sample":"Sample scenario","team":"The team","challenges":"What gets in the way","fit":"How FieldOps fits","day":"A day with FieldOps","feature":"See the feature"},
"hub":{
 "meta":src["hub"]["meta"],
 "eyebrow":"Use cases",
 "title":"Built for teams that work on site",
 "lead":"Three sample scenarios show how service businesses can run their day on FieldOps. The companies are fictional; every feature in them is real and in the live demo.",
 "notice":"The companies on these pages are made up to show how FieldOps fits different kinds of work. They aren't customer stories and show no real results.",
 "cards":{
  "hvac":{"title":"HVAC contractors","body":"Emergency calls next to maintenance contracts, equipment history and readings on every visit.","more":"Read the HVAC scenario"},
  "cleaning":{"title":"Cleaning companies","body":"Recurring visits across many sites, crews instead of single technicians, and proof that the work was done.","more":"Read the cleaning scenario"},
  "property":{"title":"Property maintenance","body":"Work orders from building managers, response times in the contract and a record of every visit per building.","more":"Read the property scenario"}
 },
 "cta":{"title":"Your trade isn't listed?","lead":"FieldOps fits most businesses that send people to a customer's site. Try the demo, or tell us how your team works."}
},
"hvac":{
 "meta":src["hvac"]["meta"],
 "eyebrow":"HVAC contractors",
 "title":"Emergency calls and maintenance contracts on the same board",
 "lead":"How a heating and air conditioning contractor can keep urgent repairs, quarterly maintenance and equipment history in one place.",
 "notice":"Larkfield Heating & Air is a fictional company. This scenario shows how FieldOps features fit an HVAC business; it isn't a customer story.",
 "team":{"title":"Larkfield Heating & Air","facts":["6 technicians, 2 of them certified for refrigerant work","1 dispatcher and the owner in the office","Homes and small offices: repairs, tune-ups, installations and quarterly filter contracts"]},
 "challenges":[
  it("Emergency calls break the plan","A no-cooling call in a heat wave needs a slot today, and every move risks a double booking or the wrong technician."),
  it("Maintenance contracts slip","Quarterly visits tracked in a spreadsheet get missed until the customer calls."),
  it("Equipment history lives in someone's head","On site, nobody knows the unit's model, warranty or what was done last time."),
  it("Paperwork after hours","Reports and invoices get typed up at night from notes and photos.")
 ],
 "fit":[
  {"title":"Priorities with SLA targets","body":"Urgent jobs carry response and resolution deadlines and show at risk on the board before they're late.","feature":"dispatch"},
  {"title":"Skills on the board","body":"Refrigerant work is a skill; dragging a job onto someone without it raises a conflict.","feature":"dispatch"},
  {"title":"Maintenance plans","body":"Quarterly visits create their jobs ahead of time, with the checklist and SLA deadlines from the visit date.","feature":"features"},
  {"title":"Equipment per site","body":"Every unit with its warranty status and service history, on the job page.","feature":"features"},
  {"title":"Readings, report, invoice","body":"Checklist readings feed an AI-drafted service report, and the invoice fills in labor and parts.","feature":"ai"}
 ],
 "day":[
  it("7:00 AM · Daily digest","The owner reads yesterday's jobs, SLA compliance and the most overdue jobs in the morning email."),
  {"title":"8:10 AM · A request through the portal","body":"A customer writes that the upstairs AC blows warm air and adds a photo. The AI draft suggests AC repair, a checklist and questions to ask; the dispatcher applies three suggestions and confirms.","alt":"A portal request with the AI's suggested title, service type, priority and checklist next to the customer's request"},
  {"title":"8:30 AM · Onto the board","body":"The dispatcher drags the job onto a lane. The board flags that this technician isn't certified for refrigerant work, so it goes to someone who is.","alt":"The dispatch board: a day view with one lane per technician and the unscheduled jobs queue"},
  {"title":"11:00 AM · On site","body":"The technician taps en route, works through the checklist with supply and return temperatures, adds photos and gets the customer's signature.","alt":"My day on a phone: the visit in progress with Directions and Open job, then the rest of today's visits"},
  {"title":"12:15 PM · The report goes out","body":"Completing the job creates a draft service report; someone in the office reviews it and sends the customer a PDF link.","alt":"A service report ready for review, with the work done, readings and parts used"},
  {"title":"Every quarter · Filter changes","body":"Each office's maintenance plan creates its next filter-change visit ahead of time, ready to schedule.","alt":"A customer's maintenance plans with their schedules and next visits"}
 ],
 "cta":{"title":"Run Larkfield's day yourself","lead":"The live demo's sample company does HVAC and cleaning work. Sign in as the dispatcher and try it."}
},
"cleaning":{
 "meta":src["cleaning"]["meta"],
 "eyebrow":"Cleaning companies",
 "title":"Recurring visits, crews and proof of work",
 "lead":"How a commercial cleaning company can run weekly contracts across many sites and show customers the work was done.",
 "notice":"Tidewell Cleaning Co. is a fictional company. This scenario shows how FieldOps features fit a cleaning business; it isn't a customer story.",
 "team":{"title":"Tidewell Cleaning Co.","facts":["14 cleaners working in crews of two or three","1 dispatcher who also orders supplies","Offices and clinics on weekly or fortnightly contracts, plus one-off deep cleans"]},
 "challenges":[
  it("Dozens of recurring visits","Weekly and fortnightly visits across many sites are easy to double-book or forget."),
  it("Crews, not single technicians","Each visit needs two or three people, and one sick day changes several crews."),
  it("Proving the work was done","Customers ask whether the restrooms were restocked or the floors done, and there's no record."),
  it("Supplies bought on the go","Receipts get lost and nobody knows what was approved.")
 ],
 "fit":[
  {"title":"Maintenance plans for contracts","body":"Each contract repeats every week or two and creates its jobs ahead of time, without drift at month ends.","feature":"features"},
  {"title":"Crews with a lead","body":"Several people on one job, with a lead; time off and working hours raise conflicts on the board.","feature":"dispatch"},
  {"title":"Checklists with photo items","body":"Photo items and a signature on each visit become the record the customer can trust.","feature":"mobile"},
  {"title":"Expenses with receipts","body":"Supplies are requested with a receipt photo and approved automatically below a threshold.","feature":"mobile"},
  {"title":"A portal for extra requests","body":"Office managers ask for a deep clean with photos, and it arrives as a draft job for review.","feature":"features"}
 ],
 "day":[
  {"title":"6:00 AM · The crew starts","body":"The crew lead opens My day: three offices in order, with the access notes for each site.","alt":"My day on a phone: the visit in progress with Directions and Open job, then the rest of today's visits"},
  {"title":"6:30 AM · Proof as they go","body":"Checklist items for each area, with photos where the customer wants proof, are ticked off on the phone.","alt":"A job's checklist on a phone: readings, a required item and a photo item, with Hold and Complete buttons"},
  {"title":"9:00 AM · A sick day","body":"A cleaner's time off is added. The board flags Thursday's visits that now conflict, and the dispatcher reassigns them.","alt":"The dispatch board with the sidebar collapsed: visits in each technician's lane and the unscheduled queue with SLA badges"},
  {"title":"11:00 AM · An extra request","body":"A clinic's office manager asks for a weekend deep clean through the portal and follows it there.","alt":"The customer portal's home page with open and past jobs and a Request service button"},
  {"title":"2:00 PM · Supplies","body":"A crew lead requests paper towels and soap with a receipt photo; it's under the threshold and approves itself.","alt":"The approvals inbox with part and expense requests waiting for a decision"},
  {"title":"Every two weeks · The next round","body":"Each contract's plan has already created its next visits, ready on the board.","alt":"A customer's maintenance plans with their schedules and next visits"}
 ],
 "cta":{"title":"See the cleaning work in the demo","lead":"The demo company runs office cleaning plans every two weeks. Sign in as the dispatcher to see them."}
},
"property":{
 "meta":src["property"]["meta"],
 "eyebrow":"Property maintenance",
 "title":"Work orders with response times you can show",
 "lead":"How a property maintenance contractor can take requests from building managers, meet the response times in its contracts and keep a record per building.",
 "notice":"Kestrel Property Services is a fictional company. This scenario shows how FieldOps features fit property maintenance; it isn't a customer story.",
 "team":{"title":"Kestrel Property Services","facts":["9 technicians across general maintenance, plumbing and electrical work","2 dispatchers and the owner","Property management companies with dozens of buildings between them"]},
 "challenges":[
  it("Requests from everywhere","Calls, emails and chat messages from building managers end up in different places."),
  it("Response times in the contract","Managers expect urgent work answered within hours and want to see whether it was."),
  it("Waiting for access","A technician can't get into a unit, and the clock keeps running against the contract."),
  it("A history per building","Owners ask what was done in a building last year, and on which equipment.")
 ],
 "fit":[
  {"title":"The customer portal","body":"Building managers request work with photos and preferred times, and follow each job's status.","feature":"features"},
  {"title":"SLA in business hours","body":"Response and resolution targets per priority, counted in business hours, with alerts before a breach.","feature":"dispatch"},
  {"title":"On hold pauses the clock","body":"Waiting on the customer stops the resolution clock, and the deadline moves by the time paused.","feature":"dispatch"},
  {"title":"Sites and equipment","body":"Buildings are sites, boilers and pumps are equipment, each with its service history.","feature":"features"},
  {"title":"Reports and an audit trail","body":"Service report PDFs for the manager, and an audit log of every change.","feature":"ai"}
 ],
 "day":[
  {"title":"8:00 AM · Risks first","body":"The dispatcher starts with the notifications: one job is at risk of missing its response time.","alt":"The notifications page with unread notifications about assignments and SLA risks"},
  {"title":"8:20 AM · A leak in unit 4B","body":"A building manager reports a leak under a kitchen sink through the portal, with photos. It arrives as an urgent request to review.","alt":"The customer portal's home page with open and past jobs and a Request service button"},
  {"title":"10:00 AM · No access yet","body":"The tenant isn't home, so the job goes on hold waiting for the customer. The SLA clock pauses until access is arranged.","alt":"SLA policy settings with response and resolution targets for each priority"},
  {"title":"1:00 PM · A part above the threshold","body":"The technician requests a replacement valve. It's above the dispatcher's limit, so the owner approves it from the inbox.","alt":"The approvals inbox with part and expense requests waiting for a decision"},
  {"title":"4:00 PM · The manager gets a report","body":"The service report goes to the building manager as a PDF, and the visit joins the site's history.","alt":"A service report ready for review, with the work done, readings and parts used"},
  {"title":"Month end · The numbers","body":"The owner filters the jobs list by customer and SLA state and exports it as CSV for the monthly review.","alt":"The jobs list with filters, saved views and SLA badges"}
 ],
 "cta":{"title":"Try the portal and the SLA clock","lead":"Sign in to the demo as a customer to request work, then as the dispatcher to handle it."}
}
}
json.dump(data,open("messages/en/useCases.json","w"),ensure_ascii=False,indent=2)
open("messages/en/useCases.json","a").write("\n")
