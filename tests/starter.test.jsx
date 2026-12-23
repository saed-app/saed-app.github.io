import { fireEvent, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { getTool } from '../src/tools/registry.js'
import { JOBS } from '../src/tools/starters.js'
import { clickButton, currentPath, readSaved, renderApp } from './helpers.jsx'

describe('أول استخدام', () => {
  it('كل شغل له 4 أو 5 أدوات موجودة دون تكرار', () => {
    for (const { tools } of JOBS) {
      expect(tools.filter((id) => getTool(id))).toEqual([...new Set(tools)])
      expect([4, 5]).toContain(tools.length)
    }
  })

  it.each(JOBS.map((job) => [job.label, job]))('«%s»: يضيف أدواته ويفتح أولها', async (label, job) => {
    await renderApp()
    fireEvent.click(screen.getByText(label))
    expect(await screen.findAllByRole('checkbox', { checked: true })).toHaveLength(job.tools.length)
    clickButton('أضفها وابدأ')
    expect(readSaved('enabledTools')).toEqual(job.tools)
    expect(currentPath()).toBe(`/tool/${job.tools[0]}`)
    expect(await screen.findByText('أدواتك جاهزة، وهذه أولها.')).toBeTruthy()
  })

  it('ما ألغاه لا يُضاف، ويُفتح ما بعده', async () => {
    await renderApp()
    fireEvent.click(screen.getByText('موظف'))
    fireEvent.click(await screen.findByRole('checkbox', { name: /^المهام/ }))
    clickButton('أضفها وابدأ')
    expect(readSaved('enabledTools')).toEqual(['appointments', 'meetings', 'notes', 'wins'])
    expect(currentPath()).toBe('/tool/appointments')
  })

  it('إذا ألغاها كلها توقف الزر، و«اختر شغلاً آخر» يعيد إلى السؤال', async () => {
    await renderApp()
    fireEvent.click(screen.getByText('أدير فريقاً'))
    for (const row of await screen.findAllByRole('checkbox')) fireEvent.click(row)
    expect(screen.getByRole('button', { name: 'أضفها وابدأ' }).disabled).toBe(true)
    clickButton('اختر شغلاً آخر')
    expect(await screen.findByText('أعمل لحسابي')).toBeTruthy()
    expect(readSaved('enabledTools') ?? []).toEqual([])
  })

  it('من عنده أدوات لا يُسأل', async () => {
    await renderApp({ tools: ['tasks'] })
    expect(screen.queryByText('أعمل لحسابي')).toBeNull()
  })
})
