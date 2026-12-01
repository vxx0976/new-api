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
  cleanup,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createInstance } from 'i18next'
import { I18nextProvider } from 'react-i18next'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import { TooltipProvider } from '@/components/ui/tooltip'
import { api } from '@/lib/api'

import type { AgentAdminRow } from '../../types'
import { AgentActionDialog } from '../agent-action-dialog'
import { AgentAdminProvider } from '../agent-admin-provider'
import { AgentsTable } from '../agents-table'

const i18n = createInstance()
await i18n.init({
  lng: 'en',
  resources: { en: { translation: {} } },
  initAsync: false,
})

const agent: AgentAdminRow = {
  id: 7,
  owner_user_id: 21,
  owner_username: 'owner-a',
  parent_agent_id: 0,
  name: 'Agent Alpha',
  type: 'reseller',
  level: 1,
  status: 1,
  earning_quota: 100000,
  history_earning_quota: 300000,
  withdrawn_quota: 0,
  rebate_rate_percent: 10,
  created_at: 1788600600,
}

function renderAgentsTable() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  return render(
    <I18nextProvider i18n={i18n}>
      <QueryClientProvider client={client}>
        <TooltipProvider>
          <AgentAdminProvider>
            <AgentsTable />
            <AgentActionDialog />
          </AgentAdminProvider>
        </TooltipProvider>
      </QueryClientProvider>
    </I18nextProvider>
  )
}

beforeEach(() => {
  vi.spyOn(api, 'get').mockImplementation(async (url) => {
    if (url === '/api/agent/admin/list') {
      return {
        data: {
          success: true,
          message: '',
          data: { items: [agent], total: 1 },
        },
      }
    }
    throw new Error(`Unexpected GET ${url}`)
  })
  vi.spyOn(api, 'post').mockResolvedValue({
    data: { success: true, message: '', data: { affected: 1 } },
  })
})

afterEach(() => {
  cleanup()
})

it('renders a row for the agent returned by the list endpoint', async () => {
  renderAgentsTable()

  expect(await screen.findByText('Agent Alpha')).toBeVisible()
  expect(screen.getByText('owner-a')).toBeVisible()
  expect(screen.getByText('#7')).toBeVisible()
  expect(api.get).toHaveBeenCalledWith('/api/agent/admin/list', {
    params: {
      page: 1,
      page_size: 20,
      keyword: '',
      status: '',
      type: '',
    },
  })
})

it('freezes the selected agent with its id and the entered note', async () => {
  renderAgentsTable()
  await screen.findByText('Agent Alpha')

  await userEvent.click(screen.getByRole('button', { name: 'Open menu' }))
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Freeze' }))

  const dialog = await screen.findByRole('alertdialog')
  await userEvent.type(
    within(dialog).getByLabelText('Note'),
    'policy violation'
  )
  await userEvent.click(
    within(dialog).getByRole('button', { name: 'Freeze agent' })
  )

  await waitFor(() => {
    expect(api.post).toHaveBeenCalledWith('/api/agent/admin/freeze', {
      agent_id: 7,
      note: 'policy violation',
    })
  })
})
