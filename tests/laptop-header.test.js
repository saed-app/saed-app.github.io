import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// ما داخل app-main يُقص عند حده، فأي هامش حوله يقطع كتلة العنوان قبل طرف الشاشة
describe('كتلة العنوان على اللابتوب والقائمة مغلقة', () => {
  const css = readFileSync('src/styles/app.css', 'utf8')
  const rules = [...css.matchAll(/([^{}]*:not\(:has\(> \.side-nav\)\)[^{}]*)\{([^}]*)\}/g)]

  it('مكان زر القائمة داخل الصفحة، لا حولها', () => {
    const padded = rules.filter(([, , body]) => /padding/.test(body)).map(([, selector]) => selector).join()
    expect(padded).toContain('.route-view')
    expect(padded).not.toMatch(/\.app-shell\s*(,|$)/)
  })
})
