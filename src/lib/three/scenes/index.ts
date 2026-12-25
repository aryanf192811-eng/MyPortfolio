import type { Built } from '../kit'
import lounge from './lounge'
import * as objects from './objects'
export const scenes: Record<string, (el: HTMLElement) => Built> = { lounge, ...objects }
