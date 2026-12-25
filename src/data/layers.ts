// What is on the plates: the interface, the API and the rule under it.
// Every line of code is copied from the project's repository, shortened to fit.
import pay from '../assets/screens/peoplepay360-1.jpg'
import aar from '../assets/screens/aaraksha-1.jpg'
import bha from '../assets/screens/bharatpure-1.jpg'
import cod from '../assets/screens/codeverter-2.jpg'
import bca from '../assets/screens/bcart-2.jpg'
import lev from '../assets/screens/levo-1.jpg'
import lat from '../assets/screens/latent-1.jpg'
export type Layer = { label: string; src?: ImageMetadata; alt?: string; api?: string[]; code?: string }
const plates = (src: ImageMetadata, alt: string, api: string[], base: string, code: string): Layer[] => [{ label: 'Interface', src, alt }, { label: 'API', api }, { label: base, code }]
export const layers: Record<string, Layer[]> = {
  peoplepay360: plates(pay, 'PeoplePay360 payroll overview', ['POST /contracts', 'POST /payruns/draft', 'POST /payruns/:id/compute', 'POST /payruns/:id/validate', 'POST /payslip-simulations', 'GET /payslips/:id/compare', 'GET /insights/attendance-anomalies'], 'Database', `ALTER TABLE contracts
  ADD CONSTRAINT
    no_overlapping_active_contracts
  EXCLUDE USING gist (
    employee_id WITH =,
    date_range  WITH &&
  ) WHERE (status = 'active');`),
  aaraksha: plates(aar, 'Aaraksha command centre map following tourists and rescuers across Northeast India', ['POST /sos', 'POST /webhooks/twilio-inbound', 'GET /sos/active-rescue', 'POST /dms', 'PATCH /govt/sos/:id/assign', 'PATCH /volunteers/me/location', 'GET /tourists/guardian/:token'], 'Server', `const existingActive = await
  sosRepo_t.findLatestActiveByTouristId(
    tourist.id)
if (existingActive) {
  const sosEvent = await
    sosRepo_t.findById(existingActive.id)
  return { sosEvent, isDuplicate: true }
}`),
  bharatpure: plates(bha, 'BharatPure buyer dashboard with quality-scored mustard, turmeric and honey', ['POST /orders', 'POST /batches', 'GET /qr/scan/:qrHash', 'POST /qr/burn/:qrHash', 'GET /price/recommendation', 'GET /demand/forecast', 'POST /routing/optimize'], 'Database', `UPDATE batches
SET remaining_quantity_kg =
    remaining_quantity_kg - $1
WHERE id = $2
  AND remaining_quantity_kg >= $1
  AND status IN
    ('listed', 'partially_sold')
RETURNING remaining_quantity_kg`),
  codeverter: plates(cod, 'CodeVerter converting Python to JavaScript with a local model', ['POST /convert', 'POST /convert/stream', 'POST /analyze', 'POST /run', 'GET /runtimes', 'GET /models', 'GET /history'], 'System', `DWORD wait_result = WaitForSingleObject(
  pi.hProcess,
  timeout_seconds * 1000);
if (wait_result == WAIT_TIMEOUT) {
  result.timed_out = true;
  TerminateProcess(pi.hProcess, 1);
}`),
  'b-cart': plates(bca, 'B-Cart stock ledger, one row for every movement', ['GET /inventory/ledger', 'POST /inventory/adjust', 'POST /purchase/:id/receive', 'POST /manufacturing/:id/produce', 'GET /products/:id/traceability', 'GET /intelligence/vendor-scores', 'PUT /passports/:id/qc'], 'Database', `ALTER TABLE products
  DROP COLUMN IF EXISTS on_hand_qty;

CREATE VIEW product_stock_view AS
SELECT product_id, SUM(CASE
  WHEN move_type = 'IN'     THEN qty
  WHEN move_type = 'OUT'    THEN -qty
  WHEN move_type = 'ADJUST' THEN qty
  ...`),
  levo: plates(lev, 'LEVO fleet analytics, shown under its hackathon name TransitOps', ['POST /trips', 'PATCH /trips/:id/dispatch', 'PATCH /trips/:id/complete', 'GET /vehicles/dispatchable', 'GET /drivers/expiring', 'PATCH /maintenance/:id/close', 'GET /dashboard/analytics/roi'], 'Rules', `if (driver.licenseExpiry < new Date())
  throw conflict(
    'Driver license has expired.',
    'LICENSE_EXPIRED');       // R8

if (cargoWeightKg >
    vehicle.maxCapacityKg)
  throw conflict(...,
    'CARGO_OVERWEIGHT');      // R9`),
  latent: plates(lat, 'Latent campus events page', ['POST /mess/order', 'POST /mess/order/:id/verify', 'GET /mess/wallet', 'POST /events/:id/rsvp', 'POST /posts/:id/poll/vote', 'GET /map/checkins/live', 'POST /study-groups/:id/join'], 'Server', `const generated_signature = crypto
  .createHmac('sha256',
    process.env.RAZORPAY_KEY_SECRET)
  .update(razorpay_order_id + '|'
    + razorpay_payment_id)
  .digest('hex');

if (generated_signature !==
    razorpay_signature) return fail(...)`),
}
