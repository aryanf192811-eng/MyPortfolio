// Won in the arcade and kept in the visitor's browser. `game` and `min` are checked when a game ends; the rest are handed out by the game itself.
export const badges: { id: string; name: string; how: string; game?: string; min?: number }[] = [
  { id: 'warm', name: 'Warm-up', how: 'Slap me 10 times', game: 'slap', min: 10 },
  { id: 'fifty', name: 'Heavy hand', how: 'Slap me 60 times in one go', game: 'slap', min: 60 },
  { id: 'legend', name: 'Needs a holiday', how: 'Slap me 200 times in one go', game: 'slap', min: 200 },
  { id: 'boop', name: 'Boop', how: 'Find the one spot that honks' },
  { id: 'mum', name: 'Good child', how: 'Answer when Mum calls' },
  { id: 'chappal', name: 'Flying slipper', how: 'Ignore Mum’s call. Go on' },
  { id: 'cushion', name: 'Pillow fighter', how: 'Lose to a cushion' },
  { id: 'dare', name: 'Dare accepted', how: 'Beat a friend’s number' },
  { id: 'days', name: 'Regular', how: 'Come back three days in a row' },
  { id: 'bugs', name: 'Exterminator', how: 'Squash 20 bugs', game: 'lounge', min: 20 },
  { id: 'rocket', name: 'Astronaut', how: 'Catch 15 stars', game: 'rocket', min: 15 },
  { id: 'server', name: 'Night shift', how: 'Save the server 25 times', game: 'server', min: 25 },
  { id: 'chip', name: 'Architect', how: 'Stack 12 layers', game: 'chip', min: 12 },
  { id: 'snake', name: 'Well fed', how: 'Eat 12 apples', game: 'snake', min: 12 },
  { id: 'cap', name: 'Graduate', how: 'Keep the cap up 15 times', game: 'cap', min: 15 },
  { id: 'boss', name: 'Nearly caught', how: 'Press B in a hurry' },
]
