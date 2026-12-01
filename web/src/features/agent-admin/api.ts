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
import { api } from '@/lib/api'
import { requireServerSuccess } from '@/lib/server-error-message'

import type {
  AgentAdminListParams,
  AgentAdminListResult,
  AgentAdminPricing,
  AgentAdminRow,
  AgentAdminWithdrawRow,
  CreatePlatformAgentPayload,
  ReviewWithdrawPayload,
  SetAgentCostRatePayload,
} from './types'

interface Envelope<T> {
  success: boolean
  message: string
  data: T
}

export async function listAgents(
  params: AgentAdminListParams
): Promise<AgentAdminListResult> {
  const res = await api.get<Envelope<AgentAdminListResult>>(
    '/api/agent/admin/list',
    { params }
  )
  requireServerSuccess(res.data)
  return res.data.data ?? { items: [], total: 0 }
}

export async function getAgentPricing(
  agentId: number
): Promise<AgentAdminPricing> {
  const res = await api.get<Envelope<AgentAdminPricing>>(
    '/api/agent/admin/pricing',
    { params: { agent_id: agentId } }
  )
  requireServerSuccess(res.data)
  return res.data.data
}

export async function createPlatformAgent(
  payload: CreatePlatformAgentPayload
): Promise<AgentAdminRow> {
  const res = await api.post<Envelope<AgentAdminRow>>(
    '/api/agent/admin/',
    payload
  )
  requireServerSuccess(res.data)
  return res.data.data
}

export async function setAgentCostRate(
  payload: SetAgentCostRatePayload
): Promise<void> {
  const res = await api.put<Envelope<null>>(
    '/api/agent/admin/pricing/cost',
    payload
  )
  requireServerSuccess(res.data)
}

export async function freezeAgent(
  agentId: number,
  note: string
): Promise<number> {
  const res = await api.post<Envelope<{ affected: number }>>(
    '/api/agent/admin/freeze',
    { agent_id: agentId, note }
  )
  requireServerSuccess(res.data)
  return res.data.data?.affected ?? 0
}

export async function unfreezeAgent(
  agentId: number,
  note: string
): Promise<number> {
  const res = await api.post<Envelope<{ affected: number }>>(
    '/api/agent/admin/unfreeze',
    { agent_id: agentId, note }
  )
  requireServerSuccess(res.data)
  return res.data.data?.affected ?? 0
}

export async function promoteAgent(
  agentId: number,
  note: string
): Promise<number> {
  const res = await api.post<Envelope<{ promoted: number }>>(
    '/api/agent/admin/promote',
    { agent_id: agentId, note }
  )
  requireServerSuccess(res.data)
  return res.data.data?.promoted ?? 0
}

export async function listPendingWithdraws(
  page: number,
  pageSize: number
): Promise<AgentAdminWithdrawRow[]> {
  const res = await api.get<Envelope<AgentAdminWithdrawRow[]>>(
    '/api/agent/admin/withdraw/pending',
    { params: { page, page_size: pageSize } }
  )
  requireServerSuccess(res.data)
  return res.data.data ?? []
}

export async function reviewWithdraw(
  id: number,
  payload: ReviewWithdrawPayload
): Promise<void> {
  const res = await api.put<Envelope<null>>(
    `/api/agent/admin/withdraw/${id}/review`,
    payload
  )
  requireServerSuccess(res.data)
}
