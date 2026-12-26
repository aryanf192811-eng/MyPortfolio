// The songs behind the 2026 Wrapped, in no order. The clips are Apple’s 30-second previews, streamed from Apple and never stored here.
// Find one at https://itunes.apple.com/search?country=in&entity=song&term=… : trackId, then previewUrl without the shared start and end.
export type Song = [title: string, artist: string, track?: number, clip?: string]
export const songs: Song[] = [
  ['Malaal', 'Yuvi', 1871641401, '221/v4/21/e9/2a/21e92a9c-c54b-0b4d-0f6d-330c0c1d6eb6/mzaf_11479568419942149672'],
  ['Aas', 'Khwaab, Divyam Sodhi, Aaghaz', 1882702095, '221/v4/a3/0f/3f/a30f3f9d-bd60-4798-12f5-703a0cbae668/mzaf_3516764237287769031'],
  ['Tum Se', 'AUR', 6819176320, '221/v4/96/69/9d/96699d8a-a15c-8418-c64e-6c3df940d48b/mzaf_10823856217067986202'],
  ['Rang', 'MYNK', 1878057998, '221/v4/96/b3/7a/96b37a6f-c1e1-10e0-3e49-1b04f0f55561/mzaf_3663590585164383238'],
  ['Doorie', 'MYNK', 1878057996, '221/v4/32/92/40/32924057-e790-46e8-6db3-6a0e876c0a9f/mzaf_9593238223797880560'],
  ['I Met Her Again', 'Maan Panu, Tav', 6812756870, '211/v4/2d/ea/99/2dea999c-b6a2-0891-bbdf-dca3a0f16818/mzaf_5014884486844538415'],
  ['Tera Hua Sahiba', 'Garvit-Priyansh, Hansika Pareek', 6787856367, '211/v4/0e/44/9d/0e449db3-b878-6953-7cc1-db22b1f3b864/mzaf_303395928538276332'],
  ['Par Ab Jo Aayegi Tu', 'AUR', 1819038199, '211/v4/27/74/6e/27746ea4-ea9a-f613-36d1-56998426af71/mzaf_18242939960129190209'],
  ['Kagaz', 'Garvit-Priyansh', 1728613862, '221/v4/48/f7/8c/48f78cbd-6e78-adba-1f9c-e452d81446b4/mzaf_9802115185440246627'],
  ['Aarzu', 'Noor, Khan, Madhurxo', 1873919525, '221/v4/62/f5/c9/62f5c962-1e4e-10a5-145c-3cb72dce1938/mzaf_8745971325415531231'],
]
export const clip = (s: Song) => `https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview${s[3]}.plus.aac.p.m4a`
export const store = (s: Song) => (s[2] ? `https://music.apple.com/in/song/${s[2]}` : `https://music.apple.com/in/search?term=${encodeURIComponent(s[0])}`)
