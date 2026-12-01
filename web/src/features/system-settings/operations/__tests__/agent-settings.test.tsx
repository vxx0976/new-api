/*
Copyright (C) 2023-2026 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { beforeEach, expect, test, vi } from 'vitest'

import { api } from '@/lib/api'

import { SettingsPageProvider } from '../../components/settings-page-context'
import { AgentSettingsSection } from '../agent-settings-section'

const defaultValues = {
  'agent_setting.enabled': false,
  'agent_setting.cost_raise_delay_hours': 72,
  'agent_setting.earnings_window_hours': 1,
  'agent_setting.min_withdraw_quota': 0,
}

function Fixture() {
  const [container, setContainer] = useState<HTMLDivElement | null>(null)
  return (
    <>
      <div ref={setContainer} />
      <SettingsPageProvider actionsContainer={container}>
        <AgentSettingsSection defaultValues={defaultValues} />
      </SettingsPageProvider>
    </>
  )
}

async function renderSettings() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  const router = createRouter({
    routeTree: createRootRoute({ component: Fixture }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
  return screen.findByRole('spinbutton', {
    name: 'Cost increase delay (hours)',
  })
}

beforeEach(() => {
  vi.spyOn(api, 'put').mockResolvedValue({ data: { success: true } })
})

test('saving the enabled switch sends only the changed option key', async () => {
  const user = userEvent.setup()
  await renderSettings()

  await user.click(screen.getByRole('switch', { name: 'Enable Agent Program' }))
  await user.click(screen.getByRole('button', { name: 'Save Changes' }))

  await waitFor(() =>
    expect(api.put).toHaveBeenCalledWith('/api/option/', {
      key: 'agent_setting.enabled',
      value: true,
    })
  )
  expect(api.put).toHaveBeenCalledTimes(1)
})

test('a non-positive cost increase delay blocks saving', async () => {
  await renderSettings()

  const delayInput = screen.getByRole('spinbutton', {
    name: 'Cost increase delay (hours)',
  })
  fireEvent.change(delayInput, { target: { value: '0' } })
  fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }))

  await waitFor(() =>
    expect(delayInput).toHaveAttribute('aria-invalid', 'true')
  )
  expect(api.put).not.toHaveBeenCalled()
})

test('zero minimum withdrawal saves as zero instead of being treated as unset', async () => {
  const user = userEvent.setup()
  await renderSettings()

  const amountInput = screen.getByRole('spinbutton', {
    name: 'Minimum withdrawal amount',
  })
  await user.clear(amountInput)
  await user.type(amountInput, '500')
  await user.click(screen.getByRole('button', { name: 'Save Changes' }))

  await waitFor(() =>
    expect(api.put).toHaveBeenCalledWith('/api/option/', {
      key: 'agent_setting.min_withdraw_quota',
      value: 500,
    })
  )
})
