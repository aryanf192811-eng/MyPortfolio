// What each project does from start to finish, and the questions people ask about it. Every line was checked against the project’s own code.
// say: what a person does or types. get: what the system gives back. A picture replaces the slip where there is a real screen.
import plan from '../assets/aaraksha/plan-confirm.jpg'
import journey from '../assets/aaraksha/plan-journey.jpg'
import stays from '../assets/aaraksha/plan-stays.jpg'
import room from '../assets/aaraksha/govt-analytics.jpg'

export type Step = { h: string; t: string; say?: string; get?: string[]; shot?: { src: ImageMetadata; alt: string; cap: string } }
type Walk = { h: string; steps: Step[]; asks: [string, string][] }
export const walks: Record<string, Walk> = {
  aaraksha: {
    h: 'One trip with Aaraksha, start to finish',
    steps: [
      { h: 'Say the trip in one sentence', t: 'Type “4 days in Meghalaya from Guwahati, under 15000, mostly nature and local culture”. The AI turns that into a form and shows you what it understood. Anything wrong? Tell it, or edit the form yourself.', shot: { src: plan, alt: 'Aaraksha Travel Assistant showing the trip it understood: Guwahati, Meghalaya, 4 days, ₹15,000, nature and culture', cap: 'What it understood, before it plans anything' } },
      { h: 'Get a plan with a price and a safety score', t: 'The AI only reads your words and tells the story. A scoring engine picks the stops, on seven things: budget, days, safety, interests, backtracking, checked places to stay, and crowds. If a figure is a guess, it says “Estimated”.', shot: { src: journey, alt: 'An Aaraksha journey from Shillong to Cherrapunji: ₹14,458 estimated, 5 days, safety 86 out of 100, with each leg priced', cap: 'Every leg has a time and a price. Demo data.' } },
      { h: 'Sleep somewhere that exists', t: 'Hotels, homestays, registered guides and craft co-operatives appear inside the plan, each with its source written on the card. Nothing is shown to a traveller until a reviewer in the control room has approved it.', shot: { src: stays, alt: 'Cherrapunji in Aaraksha with a rain warning, the nearest health centre and a verified homestay with its source', cap: 'A checked homestay, and where the fact came from. Prototype data.' } },
      { h: 'Travel as a group, without the arguments', t: 'Friends join with a code and share one plan. The app splits the costs and works out who owes whom. Short of money halfway? Say so, compare the plan before and after, then decide.', say: '“I have ₹4,000 less now”', get: ['A new plan, next to the old one', 'The price, worked out again by the server', 'Nothing changes until you say yes', 'Packing list, by AI, with an offline spare'] },
      { h: 'Get help when nothing works', t: 'Hold the button, or call out and confirm. With no data, the SOS leaves as a text message. If you can’t do anything at all, the Dead Man’s Switch does it for you. A second check looks for travellers who have gone quiet.', say: 'A missed check-in, or 6 silent hours, or 60 km off the plan', get: ['The control room is told', 'A missed check-in becomes a live SOS', 'Your last known place goes with it', 'Family see it on one link, with no app to install'] },
      { h: 'Prove that help really came', t: 'The rescuer’s phone moves on everyone’s map, along real roads. To close the case, they need a six-digit code that only the traveller has, and they must be standing within 250 metres.', say: '“I’ve reached them”', get: ['Six-digit code: checked', 'Distance: under 250 m', 'Three wrong tries, and the code locks', 'Only then can the case be closed'] },
      { h: 'Run it all from one room', t: 'The command centre has the live map, SOS dispatch, volunteer checks, trust appeals, checkpoint scans and reports. Theft or fraud goes to a separate e-FIR queue, with a case number and an officer.', shot: { src: room, alt: 'Aaraksha command centre analytics with incidents over time, types and average response', cap: 'The control room’s reports. Demo data.' } },
    ],
    asks: [
      ['How can an SOS work without internet?', 'The app packs your ID, location, type of emergency and battery level into one SMS. A text message needs only basic network coverage, not data. A gateway passes it to the server, which checks the signature, reads it and opens the same live incident as a tap in the app.'],
      ['How does Aaraksha use AI for trip planning?', 'Google’s Gemini reads a sentence such as “4 days in Meghalaya, under 15000” and fills in a form. A rule-based engine then builds and scores the route. The AI explains the result, but it can’t change the stops, the price or the safety score.'],
      ['Is there machine learning in Aaraksha?', 'Yes, one small model for destination risk. It is logistic regression written from scratch in about 90 lines. No public incident data exists for these places, so it learned from simulated incidents, and the screen says so.'],
      ['Does Aaraksha need a satellite phone or real network to test it?', 'No. It includes a satellite channel simulator, clearly labelled as one. The signal is simulated, but a message that gets through opens an SOS in the same code as everything else.'],
      ['Who built Aaraksha?', 'Ganpati Kumar, with a team, for Smart India Hackathon 2026, where it was selected for Phase 1. It is a working prototype with demo data, not a public emergency service. In a real emergency in India, call 112.'],
    ],
  },
  bharatpure: {
    h: 'One sack of turmeric, start to finish',
    steps: [
      { h: 'Sell by sending a message', t: 'The farmer writes to a WhatsApp bot, or sends a voice note, in Hindi, Hinglish or English. No app, no form. If the AI that reads messages is down, plain rules take over for text.', say: '“haldi bechna hai 120 rupaye kilo”', get: ['Fair range today: ₹175 to ₹194', 'Your price is 31.6% too low', 'Cold store: Sangli, 2.2 km away', 'You decide. Nobody pushes.'] },
      { h: 'Know what next season wants', t: 'Demand models for turmeric and mustard learned from more than 6,000 rows of real market records, from Ashoka University’s CEDA. A job runs every night and turns the forecast into advice for each growing area.', say: 'What should I plant?', get: ['Low, middle and high forecast', 'Increase, maintain or decrease', 'Which model answered, by name'] },
      { h: 'Prove what’s in the sack', t: 'A batch gets a quick test or a certified lab test before it can be listed. Its history has 22 kinds of event, and none can be edited. A shopper scans the pack and reads all of it.', say: 'Scan the code', get: ['Harvested, and by whom', 'Tested, with the score', 'Sent, and delivered', 'Opened: this code is now used up'] },
      { h: 'Get paid without a middleman', t: 'The buyer’s money is held, then released when delivery is confirmed. Afterwards the farmer gets an impact receipt, which compares the sale with the usual market rate.', say: 'Delivery confirmed', get: ['Payment released', 'The full listed price goes to the farmer', 'What the old way would have paid'] },
      { h: 'Rescue a truck that’s getting warm', t: 'The driver’s route is planned by OR-Tools over real roads. If the load gets too hot, the nearest cold store becomes the next stop, and delivery is blocked until the driver has been there.', say: 'Temperature above the limit', get: ['New next stop: nearest cold store', 'Delivery: on hold', 'Written into the batch’s history'] },
      { h: 'Turn good work into credit', t: 'Quality, delivery, payments and disputes add up to a trust score, from Bronze to Platinum. That feeds a simple credit signal. With fewer than five batches it says it doesn’t know yet.', say: 'Can I get credit?', get: ['High, medium or low', 'Or: not enough data yet', 'An estimate, never a loan offer'] },
    ],
    asks: [
      ['What is a distress sale in farming?', 'It is when a farmer needs cash at once and sells a crop for far less than it is worth. BharatPure compares the asking price with a fair range. At 20% or more below, it shows the gap and the nearest cold store, so waiting becomes a real choice.'],
      ['How does BharatPure work out a fair price?', 'It starts from current market rates for the crop, then adjusts for the batch’s tested quality and forecast demand. Turmeric and mustard use trained scikit-learn models. Other crops use a written formula, and the response names which one answered.'],
      ['How does the QR code stop fake products?', 'Every pack’s code opens the history of its batch. When the pack is opened, the code is marked as used, and a unique index in PostgreSQL means that can happen only once. A copied code shows up as already used.'],
      ['Is BharatPure connected to government systems?', 'Not live. AgriStack, eNAM and ONDC are built as sandbox versions, and the API labels them that way. It is a team project for Smart India Hackathon 2026, problem SIH26033, shown with demo data.'],
    ],
  },
  codeverter: {
    h: 'One conversion, start to finish',
    steps: [
      { h: 'Paste it and pick a language', t: 'There are 26 to choose from, and the model is any one you already have in Ollama. The new version streams in as it is written, with live counts of lines, time and speed.', say: 'Python to JavaScript', get: ['Streaming, word by word', 'Lines, characters, seconds', 'No account and no key'] },
      { h: 'Learn how slow it will be', t: 'A second question to the model rates the result: how the time and memory grow with bigger input. This is the real answer for a simple Fibonacci function.', say: 'fibonacci(n), the simple way', get: ['Time: O(2ⁿ), marked in red', 'Space: O(n)', 'Why: it calls itself twice'] },
      { h: 'Run both versions', t: 'CodeVerter finds the compilers and interpreters on your computer, and can run 13 languages. Both versions get the same typed input. Then it puts the two answers next to each other.', say: 'Run & Compare', get: ['Python says 55', 'JavaScript says 55', 'Outputs match'] },
      { h: 'See what moved', t: 'A side-by-side view marks every line that changed. Each conversion is saved in a plain file on your own disk, so you can open it again next week, or delete it.', say: 'Last Tuesday’s conversion', get: ['Before and after, line by line', 'Saved on your computer only', 'Deleted when you say so'] },
      { h: 'Know when code leaves the house', t: 'By default nothing does. If you add your own cloud key, it is used only when the local model can’t be reached, and a banner tells you each time.', say: 'Ollama is not running', get: ['No key: a clear message', 'Your key: the cloud answers', 'And a banner says it did'] },
    ],
    asks: [
      ['Can AI convert code from one language to another correctly?', 'Often, but not always. The result usually looks right, and small differences hide inside it, such as how two languages round −7 divided by 2. The dependable check is to run both versions with the same input and compare the output.'],
      ['Is there a code converter that works offline?', 'CodeVerter does. It uses Ollama to run the model on your own computer, so your code isn’t sent anywhere. The server is C++17, the interface is React, and the source is public on GitHub.'],
      ['Which languages can CodeVerter run?', 'Thirteen: Python, JavaScript, TypeScript, C, C++, Java, Go, Rust, Ruby, PHP, Perl, Lua and Shell. Each needs its compiler or interpreter on your computer. It can convert between 26.'],
      ['Is it safe to run the converted code?', 'It runs with your own permissions, like any script you start yourself, so read it first. CodeVerter gives each step ten seconds and its own temporary folder, then really stops the process. That guards against endless loops, not against harmful code.'],
    ],
  },
  peoplepay360: {
    h: 'One payday, start to finish',
    steps: [
      { h: 'Start with the person', t: 'Everything hangs on the employee: contracts, work schedule, attendance and leave. A raise is a new contract with its own dates. The old one stays, so last year’s payslip is still right.', say: 'A raise from ₹85,000 to ₹95,000', get: ['Old contract: ends 31 August', 'New contract: starts 1 September', 'Overlap: refused by the database'] },
      { h: 'Count the days honestly', t: 'People check in and out, and HR can correct a mistake. Leave left is never typed into a box. It is worked out from the approved requests, every time somebody looks.', say: 'How much leave do I have?', get: ['Days given', 'Minus requests approved', 'The answer, never a stored number'] },
      { h: 'Run payroll in four steps', t: 'Pick the period, pick the people, compute, check. Warnings come before money moves. In our demo data, August is stuck on purpose, because one person has no contract.', say: 'Compute August', get: ['No bank details: 2 people', 'No contract: 1 person', 'Same person twice: caught', 'Can’t be approved yet'] },
      { h: 'Explain the payslip', t: 'Each line shows the salary rule behind it. If this month is different, Payslip Diff puts two months together and points at the reason. The PDF is one click.', say: '“Why did my salary change?”', get: ['Line by line, this month and last', 'The rule that changed', 'A payslip you can print'] },
      { h: 'Try it before you do it', t: 'The simulator asks the real payroll engine, not a copy, and then undoes everything. Every change to a contract or a pay run is written to an audit timeline.', say: 'What if we raise the allowance?', get: ['New totals, from the real engine', 'Saved: nothing', 'Real payroll: untouched'] },
      { h: 'Notice what a person would miss', t: 'Insights compare everyone’s attendance and flag what is far from the average. Another page warns whose leave will run out soon. An assistant answers questions, but it can only read the dashboard’s totals.', say: 'Anything odd this month?', get: ['Attendance far from the average', 'Leave that will run out soon', 'AI assistant: read only'] },
    ],
    asks: [
      ['How do you stop two overlapping contracts in PostgreSQL?', 'Use an exclusion constraint. It compares the employee and the date range of a new row with every active row already there. If the dates overlap, PostgreSQL rejects the insert, even when two requests arrive at the same moment.'],
      ['What is a payroll simulation?', 'A practice run that shows what payday would look like after a change. PeoplePay360 runs its real payroll engine inside a database transaction, reads the totals, then rolls the transaction back. The figures are real and nothing is saved.'],
      ['Who can see salaries in PeoplePay360?', 'There are five roles: employee, HR manager, payroll user, payroll manager and admin. Employees see only their own records. The server checks the role on each request, so hiding a button is never the only protection.'],
      ['Who built PeoplePay360?', 'Ganpati Kumar, Naresh and Parth, for Odoo Hackathon 2026. It finished in the top 50 zone-wise. The hackathon drew more than 20,000 registrations.'],
    ],
  },
  latent: {
    h: 'One day on campus, start to finish',
    steps: [
      { h: 'Morning: what’s going on?', t: 'The feed carries posts, polls, reactions and comments, and notifications arrive without a refresh. Campus Pulse adds up the last hour: who is around, which places are busy and which events start today.', say: 'Open Latent', get: ['Busiest places, last hour', 'Study groups coming up', 'Events in the next 24 hours'] },
      { h: 'Noon: eat', t: 'See today’s menu for each mess. Pay from the campus wallet or through Razorpay, and get a meal coupon. The server sets the price and checks the payment signature before the coupon exists.', say: 'Lunch for two', get: ['Price: from the server', 'Signature: checked', 'Coupon: active'] },
      { h: 'Afternoon: find your people', t: 'Search students by department and year. Seniors who want to help can sign up as mentors and list their subjects. Study groups have a time, a place and a join button.', say: 'Someone who knows databases', get: ['Mentors, by department', 'The subjects they offered', 'A group that meets tonight'] },
      { h: 'Somewhere: find the place', t: 'The campus map has the buildings, messes and courts. Students check in, so the map knows which ones are busy before you walk there.', say: 'Is the library full?', get: ['Check-ins, live', 'Every building on one map', 'The weather, before you leave'] },
      { h: 'Evening: sell a book, find a wallet', t: 'Students sell to students in the marketplace, and mark the item as sold. Lost and found works the same way: post it, claim it, close it.', say: 'Lost: one blue wallet', get: ['A post with a picture', 'Marked as found', 'Out of everyone’s way'] },
      { h: 'Night: show up', t: 'Clubs have their own pages and members. Events take one RSVP per person, and the photos go into a shared album afterwards.', say: 'I’m going', get: ['One RSVP, counted once', 'One vote per poll', 'Memories, after the event'] },
    ],
    asks: [
      ['How do you verify a Razorpay payment on the server?', 'Join the order ID and payment ID with a | between them, then sign that text with your secret key, using HMAC-SHA256. Compare the result with the signature you were sent. If they differ, the payment is not proved, whatever the browser says.'],
      ['How can an app show which places are busy?', 'In Latent, students check in at a place on the map. The server counts the check-ins from the last hour and lists the five busiest places. It is a count of people who chose to check in, not phone tracking.'],
      ['How do live updates work without refreshing?', 'Latent uses server-sent events. The browser opens one connection and keeps it open, and the server writes to it when something happens. For one-way news it is simpler than WebSockets.'],
      ['Who built Latent?', 'Ganpati Kumar, a computer science student at Parul University in Vadodara. The code is public on GitHub, and the screens on this page use demo data.'],
    ],
  },
  'b-cart': {
    h: 'One order, start to finish',
    steps: [
      { h: 'Confirm the order, and the gap orders itself', t: 'B-Cart reserves what is free. For the rest it writes a draft purchase order, or a manufacturing order with its parts and work steps. It all happens in one transaction.', say: 'Example: 40 ordered, 25 free', get: ['Reserved: 25', 'Short: 15', 'Bought? A draft purchase order', 'Made here? A manufacturing order'] },
      { h: 'Make it, step by step', t: 'A bill of materials says what goes in and who does what. Work steps start, pause, resume and finish. If a work centre is booked past 80% of its day, it is marked as a bottleneck.', say: 'Is the workshop overloaded?', get: ['Minutes waiting in the queue', 'Load, as a percentage', 'Over 80%: bottleneck'] },
      { h: 'Give the batch a passport', t: 'Finished goods get a passport with a batch number. It lists each part, how much was used and which vendor sold it. Quality control marks it passed or failed, and it prints as a PDF.', say: 'Where did this come from?', get: ['Every part in the batch', 'The vendor behind each one', 'Quality check: passed or failed'] },
      { h: 'Reorder before the shelf is empty', t: 'It looks at 30 days of real use, what is on the shelf and what is already on its way. If you will run out before a new delivery could arrive, you hear about it now.', say: 'What should I buy today?', get: ['Days of stock left', 'Days the vendor needs', 'How much to order'] },
      { h: 'Score the vendors', t: 'No opinions. Half of the score is arriving on time, 30% is sending everything ordered, and 20% is how little gets rejected.', say: 'Can I trust this vendor?', get: ['On time: 50%', 'Complete: 30%', 'Quality: 20%'] },
      { h: 'Start the day with one list', t: 'The control tower puts the worst news first: stock below the minimum, overloaded work centres, orders waiting more than three days, and vendors slipping. Each one comes with what to do.', say: 'Good morning', get: ['Stock critically low: reorder', 'Order late: call the customer', 'Vendor slipping: find another'] },
    ],
    asks: [
      ['What is a stock ledger?', 'A list of every movement of stock: in, out, reserved, released or adjusted. Rows are added and never edited. Stock on hand is the sum of the rows, so there is always a reason behind the number.'],
      ['How does an ERP prevent overselling?', 'Lock the product row before checking stock. Two sales of the same product then take turns. The second one reads the new balance, and gets a refusal if there isn’t enough. In PostgreSQL that lock is SELECT … FOR UPDATE.'],
      ['What is a product passport?', 'A record that belongs to one finished batch. In B-Cart it holds the batch number, every part and quantity used, the vendor who supplied each part, and the quality check. If something fails later, you know which other batches to look at.'],
      ['Who built B-Cart?', 'Ganpati Kumar, with help from Naresh Suthar. The code is public on GitHub, and the screens on this page show demo data.'],
    ],
  },
  levo: {
    h: 'One trip, start to finish',
    steps: [
      { h: 'Know who can drive', t: 'Every vehicle and driver has a status. At eight each morning, a job looks for licences with 30 days or less to run and warns the team, once a day for each driver.', say: 'Who’s free today?', get: ['Available, on trip or off duty', 'Vehicles in the workshop: hidden', 'Licence ends in 12 days: warned'] },
      { h: 'Ask nine questions', t: 'The rules look at the vehicle, the driver and the load. They run when a trip is planned, and again when it leaves, because things change in between.', say: '600 kg on a 500 kg van', get: ['“Cargo 600kg exceeds vehicle capacity of 500kg (excess: 100.0kg).”', 'Saved: nothing'] },
      { h: 'Look at the sky', t: 'LEVO reads the weather at both ends, and an AI model rates the risk and the likely delay. Trips on the road are checked again every hour. If the weather service is down, work carries on.', say: 'Is this route safe today?', get: ['Low, medium or high', 'Likely delay, in hours', 'High: the team gets an alert'] },
      { h: 'Finish, and the workshop is booked', t: 'Closing a trip updates the odometer. If the service distance has passed, the vehicle goes to the workshop, a maintenance record opens and a notice goes out, all in one step.', say: 'Trip done, 10,240 km since service', get: ['Vehicle: in the workshop', 'Maintenance record: open', 'Dispatch: can’t pick it'] },
      { h: 'Be fair to drivers', t: 'Each driver has a safety score from 0 to 100. Every change is written down with its reason. Only a safety officer can suspend a driver, or bring one back.', say: 'Why is my score 72?', get: ['Every change, with a date', 'The reason for each one', 'Who can put it right'] },
      { h: 'Find out what a truck costs', t: 'Fuel, repairs and expenses add up for each vehicle, next to what it earned. Four roles see different things, and reports come out as CSV or PDF.', say: 'Is the old truck worth it?', get: ['Cost and return, per vehicle', 'How much of the fleet is used', 'CSV and PDF'] },
    ],
    asks: [
      ['What is fleet management software?', 'It keeps track of vehicles, drivers, trips, maintenance and costs in one place. The useful kind also refuses mistakes. LEVO checks nine rules before a trip starts, such as load, licence and workshop status.'],
      ['How do you stop two trips from using the same truck?', 'Check the truck’s status and update it inside the same database transaction as the trip. In LEVO, the trip, vehicle, driver and event log are saved together. If one part fails, none of them change.'],
      ['How does LEVO use AI?', 'Only for weather. It sends the conditions at both ends of the route to xAI’s Grok and asks for a risk level, a likely delay and advice. The nine dispatch rules are plain code, and AI can’t overrule them.'],
      ['Who built LEVO?', 'Ganpati Kumar, in TypeScript with Express, Prisma, PostgreSQL and React. It began as TransitOps, so some screens show that name. The code is public on GitHub.'],
    ],
  },
}
