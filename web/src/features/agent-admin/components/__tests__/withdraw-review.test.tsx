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

import { api } from '@/lib/api'

import type { AgentAdminWithdrawRow } from '../../types'
import { WithdrawReviewPanel } from '../withdraw-review-panel'

const i18n = createInstance()
await i18n.init({
  lng: 'en',
  resources: { en: { translation: {} } },
  initAsync: false,
})

const pendingWithdraw: AgentAdminWithdrawRow = {
  id: 11,
  agent_id: 7,
  owner_user_id: 21,
  quota: 250000,
  status: 1,
  payee_info: 'alipay: agent@example.com',
  review_note: '',
  payment_ref: '',
  created_at: 1788600600,
}

function renderPanel() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  return render(
    <I18nextProvider i18n={i18n}>
      <QueryClientProvider client={client}>
        <WithdrawReviewPanel />
      </QueryClientProvider>
    </I18nextProvider>
  )
}

beforeEach(() => {
  vi.spyOn(api, 'get').mockResolvedValue({
    data: { success: true, message: '', data: [pendingWithdraw] },
  })
  vi.spyOn(api, 'put').mockResolvedValue({
    data: { success: true, message: '', data: null },
  })
})

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

it('approves a pending withdrawal with the entered payment reference', async () => {
  renderPanel()

  expect(await screen.findByText('alipay: agent@example.com')).toBeVisible()

  await userEvent.click(screen.getByRole('button', { name: 'Approve' }))
  const dialog = await screen.findByRole('dialog')
  await userEvent.type(
    within(dialog).getByLabelText('Payment reference'),
    'TX-9001'
  )
  await userEvent.click(within(dialog).getByRole('button', { name: 'Approve' }))

  await waitFor(() => {
    expect(api.put).toHaveBeenCalledWith(
      '/api/agent/admin/withdraw/11/review',
      {
        approve: true,
        note: '',
        payment_ref: 'TX-9001',
      }
    )
  })
})

it('rejects a withdrawal only after a reason is provided', async () => {
  renderPanel()

  expect(await screen.findByText('alipay: agent@example.com')).toBeVisible()

  await userEvent.click(screen.getByRole('button', { name: 'Reject' }))
  const dialog = await screen.findByRole('dialog')
  await userEvent.click(within(dialog).getByRole('button', { name: 'Reject' }))
  expect(api.put).not.toHaveBeenCalled()

  await userEvent.type(
    within(dialog).getByLabelText('Review note'),
    'payee mismatch'
  )
  await userEvent.click(within(dialog).getByRole('button', { name: 'Reject' }))

  await waitFor(() => {
    expect(api.put).toHaveBeenCalledWith(
      '/api/agent/admin/withdraw/11/review',
      {
        approve: false,
        note: 'payee mismatch',
        payment_ref: '',
      }
    )
  })
})
