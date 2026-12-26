// @vitest-environment jsdom
import { cleanup, fireEvent, screen } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from 'src/test/renderWithProviders'
import { DataGrid } from './data-grid'
import { Button, Drawer, FormControl, IconButton, MenuItem, Select, Tab, Tabs, TextField } from './muiBridge'

afterEach(cleanup)

describe('select', () => {
  const sizes = [20, 40].map(n => (
    <MenuItem key={n} value={n}>
      {n} / page
    </MenuItem>
  ))

  it('is one dropdown, and hands back the option value with its original type', () => {
    const onChange = vi.fn()
    renderWithProviders(
      <TextField select label='Page size' value={20} onChange={onChange}>
        {sizes}
      </TextField>
    )
    const box = screen.getByRole('combobox', { name: 'Page size' })
    expect(box.tagName).toBe('SELECT')
    expect(box.value).toBe('20')
    fireEvent.change(box, { target: { value: '40' } })
    expect(onChange.mock.calls[0][0].target.value).toBe(40)
  })

  it.each([
    ['its own prop', <Select key='a' aria-label='x' value={20} disabled>{sizes}</Select>],
    ['its FormControl', <FormControl key='b' disabled><Select aria-label='x' value={20}>{sizes}</Select></FormControl>]
  ])('is disabled by %s', (_, ui) => {
    renderWithProviders(ui)
    expect(screen.getByRole('combobox').disabled).toBe(true)
  })

  it('reads options inside fragments, and does not pass off the first one as an unknown value', () => {
    renderWithProviders(
      <Select aria-label='Action' value='gone'>
        <>
          <MenuItem value='login'>Sign in</MenuItem>
          <MenuItem value='logout'>Sign out</MenuItem>
        </>
      </Select>
    )
    expect(screen.getAllByRole('option').map(o => o.textContent)).toEqual(['gone', 'Sign in', 'Sign out'])
    expect(screen.getByRole('combobox').selectedOptions[0].textContent).toBe('gone')
  })

  it('keeps an array for a multiple select', () => {
    const onChange = vi.fn()
    renderWithProviders(
      <Select multiple label='Audience' value={['Trainee']} onChange={onChange}>
        <MenuItem value='Trainee'>Trainee</MenuItem>
        <MenuItem value='Trainer'>Trainer</MenuItem>
      </Select>
    )
    fireEvent.click(screen.getByRole('checkbox', { name: 'Trainer' }))
    expect(onChange.mock.calls[0][0].target.value).toEqual(['Trainee', 'Trainer'])
  })
})

describe('buttons', () => {
  it('look disabled when they are', () => {
    renderWithProviders(
      <>
        <Button disabled>Save</Button>
        <IconButton disabled aria-label='Delete' />
        <Button>Open</Button>
      </>
    )
    for (const name of ['Save', 'Delete']) {
      const { style } = screen.getByRole('button', { name })
      expect(style.cursor).toBe('not-allowed')
      expect(style.opacity).toBe('0.5')
    }
    expect(screen.getByRole('button', { name: 'Open' }).style.cursor).toBe('pointer')
  })
})

describe('drawer', () => {
  it('scrolls, and takes its width and padding from PaperProps', () => {
    renderWithProviders(
      <Drawer open onClose={() => {}} PaperProps={{ sx: { width: 520, p: 3 } }}>
        <p>content</p>
      </Drawer>
    )
    const paper = screen.getByText('content').parentElement
    expect(paper.style.overflowY).toBe('auto')
    expect(paper.style.width).toBe('520px')
    expect(paper.style.padding).toBe('24px')
  })
})

describe('grid rows', () => {
  it('keeps cell state with its record when rows carry only _id', () => {
    const columns = [{ field: 'name', renderCell: p => <input aria-label={p.row.name} defaultValue={p.row.name} /> }]
    const { rerender } = renderWithProviders(<DataGrid columns={columns} rows={[{ _id: '1', name: 'one' }]} />)
    fireEvent.change(screen.getByLabelText('one'), { target: { value: 'edited' } })
    rerender(<DataGrid columns={columns} rows={[{ _id: '2', name: 'two' }]} />)
    expect(screen.getByLabelText('two').value).toBe('two')
  })
})

describe('tabs', () => {
  const selected = () => screen.queryAllByRole('tab', { selected: true }).map(t => t.textContent)
  const open = name => fireEvent.click(screen.getByRole('tab', { name }))

  // Most pages keep the open tab as a number and give their tabs no `value`, as MUI allows.
  function Numbered({ settings = true, initial = 0 }) {
    const [tab, setTab] = useState(initial)
    return (
      <>
        <Tabs value={tab} onChange={(_, v) => setTab(v)}>
          <Tab label='Overview' />
          {settings && <Tab label='Settings' />}
          <Tab label='Ledger' />
        </Tabs>
        <p>showing {String(tab)}</p>
      </>
    )
  }

  it('marks the tab at the position given', () => {
    renderWithProviders(<Numbered initial={2} />)
    expect(selected()).toEqual(['Ledger'])
  })

  it('hands back the position of a tab with no value, and can return to the first', () => {
    renderWithProviders(<Numbered />)
    open('Ledger')
    screen.getByText('showing 2')
    expect(selected()).toEqual(['Ledger'])
    open('Overview')
    screen.getByText('showing 0')
    expect(selected()).toEqual(['Overview'])
  })

  it('counts only the tabs that are rendered', () => {
    renderWithProviders(<Numbered settings={false} />)
    open('Ledger')
    screen.getByText('showing 1')
    expect(selected()).toEqual(['Ledger'])
  })

  it('hands back a value the tab was given', () => {
    const onChange = vi.fn()
    renderWithProviders(
      <Tabs value='overview' onChange={onChange}>
        <Tab label='Overview' value='overview' />
        <Tab label='Partners' value='partners' />
      </Tabs>
    )
    expect(selected()).toEqual(['Overview'])
    open('Partners')
    expect(onChange.mock.calls[0][1]).toBe('partners')
  })
})
