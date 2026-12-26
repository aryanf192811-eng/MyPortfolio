// The words of each story film: four to six beats, a headline and a line each. The pictures are in lib/three/scenes/films.ts.
// `sky` is the colour behind the words, `glow` the light behind the scene. Every fact here is also in the story below the film.
type Film = { sky: string; glow: string; dark?: boolean; beats: [string, string][] }
export const films: Record<string, Film> = {
  aaraksha: { sky: '#0a2a2c', glow: '#2b6b63', dark: true, beats: [
    ['Say where you want to go', '“4 days in Meghalaya, under 15000.” The AI reads the sentence. A scoring engine picks the stops, the price and the safety score.'],
    ['Stay with people who exist', 'Homestays, guides and weavers join the plan, but only after somebody in the control room has checked them.'],
    ['The signal dies first', 'A trekker is hurt above Tawang, more than 3,000 metres up. There is no data. A normal safety app would show a loading spinner.'],
    ['One button, one text', 'Hold SOS, and the app packs who, where and what happened into a single SMS. Even the oldest network can carry that.'],
    ['Over the mountain', 'The server checks where the text came from, reads it, and opens a live incident.'],
    ['Four screens light up', 'The tourist, the family, a rescuer and the control room all see the same incident. The rescue closes only with the tourist’s six-digit code.'],
  ] },
  bharatpure: { sky: '#fff1e2', glow: '#ffd28f', beats: [
    ['A farmer has to sell today', 'The buyer knows it, and offers ₹120 a kilo for good turmeric.'],
    ['An engine works out what’s fair', 'A Python service forecasts demand and prices this batch at ₹175 to ₹194.'],
    ['So the bot speaks up', 'The offer is more than 20% too low. WhatsApp shows the farmer the gap, and a cold store 2.2 km away. The farmer decides.'],
    ['Then it plans the truck', 'OR-Tools puts the stops in order, over real road distances, within what each truck can carry.'],
  ] },
  codeverter: { sky: '#0c2f2d', glow: '#23665f', dark: true, beats: [
    ['Python says minus four', 'Divide −7 by 2 with two slashes, and Python rounds down.'],
    ['The translation looks perfect', 'A model on your own computer streams out clean JavaScript. Nobody in the review would question it.'],
    ['So run them both', 'A C++17 server starts each version as its own process and gives it ten seconds to finish.'],
    ['−4 is not −3', 'Reading the code missed it. Running the code didn’t.'],
  ] },
  peoplepay360: { sky: '#e9f5f0', glow: '#a5dccb', beats: [
    ['One person, one contract', 'January to June. So far, payroll is easy.'],
    ['Then comes the raise', 'Somebody adds April to September and forgets to end the old one. That’s two salaries for one person.'],
    ['The database says no', 'PostgreSQL compares the new row with the ones already there. The dates overlap, so the row never exists.'],
    ['Rehearse payday, then undo it', 'The simulator runs the real payroll inside a transaction, reads the answer, and rolls everything back.'],
  ] },
  latent: { sky: '#fff4ea', glow: '#ffc99f', beats: [
    ['“Payment successful”', 'That’s only a sentence a browser sent. Anyone can type it.'],
    ['So every ticket stops at the gate', 'The payment gateway signs a real order with a secret. Only the gateway and the server know it.'],
    ['The server signs it again', 'It works out the signature for itself, then compares the two.'],
    ['No match, no meal', 'The forged ticket ends here. The real one gets dinner.'],
  ] },
  'b-cart': { sky: '#f3faf7', glow: '#bfe6d9', beats: [
    ['The number says 40', 'Two salespeople can both see it. Each wants to sell 25, a second apart.'],
    ['So there is no number', 'B-Cart keeps a ledger. Every movement is a new row, and the stock is what the rows add up to.'],
    ['One at a time', 'The product row is locked before any sale. The first 25 leave, and the ledger writes it down.'],
    ['Fifteen left, and it knows', 'The second sale asks for 25. It gets a refusal, with the numbers in it.'],
  ] },
  levo: { sky: '#fff6e6', glow: '#ffdf9a', beats: [
    ['6,200 kg on a 5,000 kg truck', 'On a busy morning, somebody would wave it through.'],
    ['Nine rules look first', 'Four about the vehicle, four about the driver, one about the load. The ninth says no.'],
    ['Take the extra load off', 'Nine green lamps. Now it may go.'],
    ['Four records, one moment', 'The trip, the vehicle, the driver and the log are saved together, or not at all. Then the barrier lifts.'],
  ] },
}
