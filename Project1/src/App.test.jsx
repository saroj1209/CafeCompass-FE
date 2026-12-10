import { describe, it, expect } from 'vitest'
import { render, screen, within, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import { cafes } from '../server/cafes.js'

const go = async (hash) => { window.location.hash = hash; await new Promise((r) => setTimeout(r, 30)) }
const wait = { timeout: 4000 }

describe('Home', () => {
  it('shows the sections and opens Explore with the chosen vibe', async () => {
    render(<App />)
    expect(await screen.findByText('Trending near you', {}, wait)).toBeInTheDocument()
    expect(screen.getByText('Hidden gems')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Rooftop' }))
    expect(window.location.hash).toBe('#/explore?vibe=rooftop')
    const expected = cafes.filter((c) => c.vibes.includes('rooftop')).length
    expect(await screen.findByText(`${expected} ${expected === 1 ? 'café' : 'cafés'}`, {}, wait)).toBeInTheDocument()
  })
  it('shows an empty state for a search with no match', async () => {
    render(<App />)
    await screen.findByText('Trending near you', {}, wait)
    await userEvent.type(screen.getByLabelText('Search cafés'), 'zzzzqq')
    expect(await screen.findByText('No cafés match yet')).toBeInTheDocument()
  })
})

describe('Saving', () => {
  it('saves, persists to localStorage, lists on Saved and removes', async () => {
    render(<App />)
    await screen.findByText('Trending near you', {}, wait)
    await userEvent.click(screen.getAllByRole('button', { name: 'Save Kopi & Kiln' })[0])
    expect(JSON.parse(localStorage.getItem('cafecompass:saved'))).toEqual([1])
    await go('#/saved')
    const heading = await screen.findByText('1 saved café', {}, wait)
    expect(heading).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Remove Kopi & Kiln from saved' }))
    expect(await screen.findByText('Nothing saved yet')).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem('cafecompass:saved'))).toEqual([])
  })
  it('starts with the empty state when nothing is saved', async () => {
    await go('#/saved')
    render(<App />)
    expect(await screen.findByText('Nothing saved yet', {}, wait)).toBeInTheDocument()
  })
})

describe('Explore', () => {
  it('combines rating and budget filters, then clears them', async () => {
    await go('#/explore')
    render(<App />)
    await screen.findByText(`${cafes.length} cafés`, {}, wait)
    await userEvent.selectOptions(screen.getByLabelText('Minimum rating'), '4.5')
    await userEvent.click(within(screen.getByRole('group', { name: 'Budget' })).getByRole('button', { name: '₹₹' }))
    const n = cafes.filter((c) => c.rating >= 4.5 && c.price === 2).length
    expect(await screen.findByText(`${n} ${n === 1 ? 'café' : 'cafés'}`)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(await screen.findByText(`${cafes.length} cafés`)).toBeInTheDocument()
  })
  it('switches to the map, shows one pin per café, previews a café and closes with Escape', async () => {
    await go('#/explore')
    render(<App />)
    await screen.findByText(`${cafes.length} cafés`, {}, wait)
    await userEvent.click(screen.getByRole('button', { name: 'Map' }))
    const pins = await screen.findAllByRole('button', { name: /rated \d/ })
    expect(pins.length).toBeGreaterThan(0)
    await userEvent.click(pins[0])
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByRole('link', { name: 'Directions' }).getAttribute('href')).toMatch(/^https:\/\/www\.google\.com\/maps\/dir\/\?api=1&destination=-?\d+\.\d+,-?\d+\.\d+$/)
    await userEvent.click(within(dialog).getByRole('button', { name: 'More info' }))
    expect(within(dialog).getByText(/Hours:/)).toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })
})

describe('Search', () => {
  it('finds by name and shows an empty state', async () => {
    await go('#/search')
    render(<App />)
    await screen.findByText(`${cafes.length} cafés`, {}, wait)
    await userEvent.type(screen.getByLabelText('Search cafés'), 'library')
    expect(await screen.findByText('1 café')).toBeInTheDocument()
    await userEvent.clear(screen.getByLabelText('Search cafés'))
    await userEvent.type(screen.getByLabelText('Search cafés'), 'zzzzqq')
    expect(await screen.findByText('No cafés match your search')).toBeInTheDocument()
  })
  it('filters by menu availability', async () => {
    await go('#/search')
    render(<App />)
    await screen.findByText(`${cafes.length} cafés`, {}, wait)
    await userEvent.click(screen.getByRole('button', { name: 'Menu available' }))
    expect(await screen.findByText(`${cafes.filter((c) => c.menu).length} cafés`)).toBeInTheDocument()
  })
})

describe('Café details', () => {
  it('shows menu, honest unverified fields, gallery lightbox and both direction options', async () => {
    await go('#/cafe/3')
    render(<App />)
    expect(await screen.findByRole('heading', { name: 'Seoul Stove' }, wait)).toBeInTheDocument()
    expect(screen.getAllByText('Not verified yet').length).toBe(2)
    expect(screen.getByText('Cappuccino')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Explore on CafeCompass' })).toHaveAttribute('href', '#/explore?view=map&focus=3')
    expect(screen.getByRole('link', { name: 'Open in Google Maps' }).getAttribute('href')).toContain('google.com/maps/dir')
    await userEvent.click(screen.getAllByRole('button', { name: /Open photo 1 of Seoul Stove/ })[0])
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })
  it('shows a no-menu message for a café without a menu and a not-found page for bad ids', async () => {
    await go('#/cafe/9')
    const { unmount } = render(<App />)
    expect(await screen.findByText('This café has not listed a menu yet.', {}, wait)).toBeInTheDocument()
    unmount()
    await go('#/cafe/999')
    render(<App />)
    expect(await screen.findByText('We could not find that café', {}, wait)).toBeInTheDocument()
  })
})

describe('Mood discovery', () => {
  it('needs at least one preference, then returns matches with reasons and drawbacks', async () => {
    await go('#/mood')
    render(<App />)
    const button = await screen.findByRole('button', { name: 'Find my café' })
    expect(button).toBeDisabled()
    await userEvent.click(screen.getByRole('button', { name: 'Calm' }))
    await userEvent.click(screen.getByRole('button', { name: 'Quiet' }))
    expect(button).toBeEnabled()
    await userEvent.click(button)
    expect((await screen.findAllByText('Why it matches', {}, wait)).length).toBeGreaterThan(0)
    expect(screen.getAllByText('Noise level has not been verified for this café').length).toBeGreaterThan(0)
    expect(screen.getByText(/No AI model is connected/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Start over' }))
    expect(screen.getByRole('button', { name: 'Find my café' })).toBeDisabled()
  })
})

describe('Profile, notifications, personalisation and routing', () => {
  it('records recently viewed cafés and shows them on Profile', async () => {
    await go('#/cafe/3')
    render(<App />)
    await screen.findByRole('heading', { name: 'Seoul Stove' }, wait)
    expect(JSON.parse(localStorage.getItem('cafecompass:recent'))).toEqual([3])
    await go('#/profile')
    expect(await screen.findByText('Recently viewed', {}, wait)).toBeInTheDocument()
    expect(await screen.findByRole('link', { name: 'Seoul Stove' }, wait)).toBeInTheDocument()
  })
  it('validates and saves account settings', async () => {
    await go('#/profile')
    render(<App />)
    const email = await screen.findByLabelText('Email', {}, wait)
    await userEvent.clear(email); await userEvent.type(email, 'nope')
    await userEvent.click(screen.getByRole('button', { name: 'Save settings' }))
    expect(screen.getByRole('alert')).toHaveTextContent('valid email')
    await userEvent.clear(email); await userEvent.type(email, 'sam@example.com')
    const name = screen.getByLabelText('Name'); await userEvent.clear(name); await userEvent.type(name, 'Sam Rao')
    await userEvent.click(screen.getByRole('button', { name: 'Save settings' }))
    expect(JSON.parse(localStorage.getItem('cafecompass:profile'))).toEqual({ name: 'Sam Rao', email: 'sam@example.com' })
  })
  it('shows sample notifications from the bell', async () => {
    render(<App />)
    await userEvent.click(await screen.findByRole('button', { name: 'Notifications' }))
    expect(screen.getByText(/Sample notifications/)).toBeInTheDocument()
  })
  it('labels Explore cafés that match saved vibes', async () => {
    localStorage.setItem('cafecompass:saved', JSON.stringify([1]))
    await go('#/explore')
    render(<App />)
    expect((await screen.findAllByText(/Matches your saved/, {}, wait)).length).toBeGreaterThan(0)
  })
  it('shows a not-found page for unknown addresses', async () => {
    await go('#/nope')
    render(<App />)
    expect(await screen.findByText('Page not found')).toBeInTheDocument()
  })
})
