import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { SkillCatalogEditor } from '../../app/posts/new/SkillCatalogEditor'

afterEach(cleanup)

describe('SkillCatalogEditor', () => {
  it('shows the fixed multipliers and explains the Manual Labor fallback', () => {
    render(<SkillCatalogEditor />)

    expect(
      screen.getByRole('table', { name: 'Fixed skills and XP multipliers' }),
    ).toBeTruthy()
    expect(screen.getByText('2.0×')).toBeTruthy()
    expect(
      screen.getByText('Automatic default when no skill is chosen'),
    ).toBeTruthy()
    expect(
      screen.queryByRole('checkbox', { name: 'Use Manual Labor' }),
    ).toBeNull()
  })

  it('limits selection to three skills and submits levels only for selected skills', () => {
    render(<SkillCatalogEditor />)

    const cooking = screen.getByRole('checkbox', {
      name: 'Use Cooking and Food Service',
    }) as HTMLInputElement
    const construction = screen.getByRole('checkbox', {
      name: 'Use Construction',
    }) as HTMLInputElement
    const electrical = screen.getByRole('checkbox', {
      name: 'Use Electrical',
    }) as HTMLInputElement
    const plumbing = screen.getByRole('checkbox', {
      name: 'Use Plumbing',
    }) as HTMLInputElement

    fireEvent.click(cooking)
    fireEvent.click(construction)
    fireEvent.click(electrical)

    expect(plumbing.disabled).toBe(true)
    expect(cooking.closest('tr')?.querySelector('select')?.disabled).toBe(false)
    expect(plumbing.closest('tr')?.querySelector('select')?.disabled).toBe(true)
  })
})
