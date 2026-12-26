// My playlist from March 2026. The clips are Apple’s 30-second previews, streamed from Apple and never stored here.
// Find one at https://itunes.apple.com/search?country=in&entity=song&term=… : trackId, then previewUrl without the shared start and end.
export type Song = [title: string, artist: string, track?: number, clip?: string]
export const songs: Song[] = [
  ['Iss Tarah', 'Chaar Diwaari, Sonu Nigam', 1872737837, '221/v4/5b/05/1f/5b051f9f-e3ba-4e50-b3d3-dd50a620fff0/mzaf_7167453146320799869'],
  ['Tasveer', 'Ali Brothers', 1821697244, '211/v4/e2/bb/d1/e2bbd10e-f498-3186-7f63-9ea54a6da598/mzaf_2212138300736761948'],
  ['Jogi', 'thiarajxtt, Bir', 1822410272, '221/v4/5e/a2/3b/5ea23b0d-6679-dd15-602e-d789296cb926/mzaf_8984642001356851727'],
  ['Barkha', 'Arijit Singh, Irshad Kamil', 1824682185, '221/v4/fc/d8/56/fcd8569b-ae9e-25a3-267a-1011b283e009/mzaf_460405165894758009'],
  ['Sun Saawariya', 'Accha Insaan', 1872735891, '221/v4/3c/31/da/3c31da65-a23e-f9b6-adbf-cef63c465cc7/mzaf_10208180748398716619'],
  ['Khat', 'Navjot Ahuja', 1854466376, '221/v4/41/71/a4/4171a467-7855-a584-6142-52418eee2cd6/mzaf_5236382006187510745'],
  ['Kaahe Mose', 'Garvit Soni, Priyansh Srivastava', 1842496539, '221/v4/a2/0f/00/a20f0089-a196-37b7-c5c3-11b46c239803/mzaf_7230777335031316799'],
  ['Fi’s Interlude', 'Ali Raza', 1786603259, '221/v4/93/a3/f0/93a3f06c-ca78-f056-fde9-a9fd58aed7d5/mzaf_7049920966202316513'],
  ['Aarzoo', ''],
  ['Sohbat', 'Ch Azan Ahmad', 1855411790, '211/v4/89/33/6c/89336c78-2ff3-1137-e141-2826961ef316/mzaf_8556194904576470678'],
]
export const clip = (s: Song) => `https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview${s[3]}.plus.aac.p.m4a`
export const store = (s: Song) => (s[2] ? `https://music.apple.com/in/song/${s[2]}` : `https://music.apple.com/in/search?term=${encodeURIComponent(s[0])}`)
