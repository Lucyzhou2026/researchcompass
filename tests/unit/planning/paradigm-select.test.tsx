import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import '@/i18n'
import { ParadigmSelect } from '@/components/design/ParadigmSelect'

describe('ParadigmSelect', () => {
  test('start disabled until paradigm selected and idea non-empty', () => {
    const onSelect = jest.fn()
    render(<ParadigmSelect onSelect={onSelect as any} />)

    const start = screen.getByRole('button', { name: /开始探索|Start/i })
    expect(start).toBeDisabled()

    fireEvent.click(screen.getAllByText(/量化研究|Quantitative/i)[0])
    expect(start).toBeDisabled()

    const textarea = screen.getByPlaceholderText(/例如|e\.g\./i)
    fireEvent.change(textarea, { target: { value: '   ' } })
    expect(start).toBeDisabled()

    fireEvent.change(textarea, { target: { value: 'test idea' } })
    expect(start).not.toBeDisabled()

    fireEvent.click(start)
    expect(onSelect).toHaveBeenCalled()
  })
})
