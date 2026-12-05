import { describe, expect, it } from 'vitest'
import { isWorkflowColor } from './docLines'

const hex = (h: string) => ({ red: parseInt(h.slice(1, 3), 16) / 255, green: parseInt(h.slice(3, 5), 16) / 255, blue: parseInt(h.slice(5, 7), 16) / 255 })

describe('highlight colours that mean something else', () => {
  it('ignores green and purple, from light to strong', () => {
    // Google Docs palette: light green 3, light green 1, green; light purple 3, purple, magenta.
    for (const c of ['#d9ead3', '#93c47d', '#00ff00', '#d9d2e9', '#9900ff', '#ff00ff']) expect(isWorkflowColor(hex(c))).toBe(true)
    // The purple of the app's Gemini tab before 0.4.
    expect(isWorkflowColor({ red: 0.91, green: 0.86, blue: 1 })).toBe(true)
  })

  it('ignores the light orange the app highlights Gemini’s changes with, but not other oranges', () => {
    expect(isWorkflowColor({ red: 1, green: 0.84, blue: 0.68 })).toBe(true)
    expect(isWorkflowColor({ red: 0.9999, green: 0.8392157, blue: 0.6784314 })).toBe(true) // #FFD6AD
    for (const c of ['#fce5cd', '#f9cb9c', '#f6b26b', '#ff9900']) expect(isWorkflowColor(hex(c))).toBe(false)
  })

  it('ignores the yellow the app highlights its own changes with', () => {
    // Read as a mark, it would make tidying a tidied tab mark the changed line correct.
    expect(isWorkflowColor({ red: 1, green: 0.95, blue: 0.6 })).toBe(true)
    expect(isWorkflowColor({ red: 0.9999, green: 0.9490196, blue: 0.6 })).toBe(true)
  })

  it('reads pure blue and light magenta as highlights, not workflow purple', () => {
    for (const c of ['#0000ff', '#ead1dc']) expect(isWorkflowColor(hex(c))).toBe(false)
  })

  it('still reads yellow, orange and other highlights', () => {
    for (const c of ['#ffff00', '#fff2cc', '#ffe599', '#ff9900', '#fce5cd', '#cfe2f3', '#00ffff', '#f4cccc']) expect(isWorkflowColor(hex(c))).toBe(false)
  })
})
