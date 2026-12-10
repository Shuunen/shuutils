import { nbSpacesIndent } from './constants.ts'

/**
 * Clean dynamic data from a string
 * @param text - the string to clean
 * @returns the cleaned string
 */
function clean(text: string) {
  return (
    text
      // 16/05/2024 17:36:32 => xx/xx/xxxx xx:xx:xx
      .replaceAll(/\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}:\d{2}/gu, 'xx/xx/xxxx xx:xx:xx')
      // 6/25/2024, 11:21:23 AM => xx/xx/xxxx xx:xx:xx
      .replaceAll(/\d{1,2}\/\d{1,2}\/\d{4}, \d{1,2}:\d{2}:\d{2} [ap]m/giu, 'xx/xx/xxxx xx:xx:xx')
      // 2024-05-16T15:36:32.000Z => xxxx-xx-xxTxx:xx:xx.xxxZ
      .replaceAll(/\d{4}-\d{2}-\d{2}(?<separator>[T ])\d{2}:\d{2}:\d{2}(?<milliseconds>\.\d{3}Z)?/gu, (_match, separator: string, milliseconds?: string) => `xxxx-xx-xx${separator}xx:xx:xx${milliseconds === undefined ? '' : '.xxxZ'}`)
      // \\documents\\file.pdf => /documents/file.pdf
      .replaceAll(/\\+(?<letter>[^"])/gu, '/$<letter>')
  )
}

/**
 * Align & clean dynamic data & operating system related stuff that can mess-up the snaps
 * @param content - the string to clean
 * @returns the content aligned for snapshots
 * @example alignForSnap('Lu et approuvé le 16/05/2024 17:36:32') // => 'Lu et approuvé le xx/xx/xxxx xx:xx:xx'
 * @example alignForSnap({ value: '\\documents\\my-file.pdf' }) // => '{ "value": "/documents/my-file.pdf" }'
 */
export function alignForSnap(content: unknown): string {
  if (typeof content === 'string') return clean(content)

  if (content === null || content === undefined) return String(content)

  if (typeof content === 'object' && 'textContent' in content) return clean(String(content.textContent))

  if (Array.isArray(content) || (typeof NodeList !== 'undefined' && content instanceof NodeList) || (typeof HTMLCollection !== 'undefined' && content instanceof HTMLCollection))
    return Array.from(content)
      .map(item => alignForSnap(item))
      .join(' | ')

  return clean(JSON.stringify(content, undefined, nbSpacesIndent))
}
