import { fireEvent, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { currentPath, renderApp } from './helpers.jsx'

describe('يوم بلا شيء', () => {
  it('الرئيسية تعرض أدوات المستخدم بترتيبه، والضغط يفتح الأداة', async () => {
    await renderApp({ tools: ['calculator', 'notes'] })
    const quiet = document.querySelector('.home-none')
    expect(quiet.textContent).toContain('لا شيء عليك اليوم.')
    expect([...quiet.querySelectorAll('.store-row-name')].map((name) => name.textContent)).toEqual(['الحاسبة', 'الملاحظات'])
    fireEvent.click(screen.getByRole('button', { name: /الملاحظات.*اكتب فكرتك/ }))
    expect(currentPath()).toBe('/tool/notes')
  })
})
