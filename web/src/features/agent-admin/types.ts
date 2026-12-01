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
import type { AgentPricingRow, AgentType } from '@/features/agent/types'

export type { AgentType }

/** Platform-side agent row returned by the admin list endpoint. */
export interface AgentAdminRow {
  id: number
  owner_user_id: number
  owner_username: string
  parent_agent_id: number
  name: string
  type: AgentType
  level: number
  status: number
  earning_quota: number
  history_earning_quota: number
  withdrawn_quota: number
  rebate_rate_percent: number
  created_at: number
}

/** Pricing of one agent, including the groups that can be priced. */
export interface AgentAdminPricing {
  agent_id: number
  groups: string[]
  rows: AgentPricingRow[]
}

/** Withdrawal request awaiting platform review. */
export interface AgentAdminWithdrawRow {
  id: number
  agent_id: number
  owner_user_id: number
  quota: number
  status: number
  payee_info: string
  review_note: string
  payment_ref: string
  created_at: number
}

export interface AgentAdminListParams {
  page: number
  page_size: number
  keyword?: string
  status?: string
  type?: string
}

export interface AgentAdminListResult {
  items: AgentAdminRow[]
  total: number
}

export interface CreatePlatformAgentPayload {
  user_id: number
  type: AgentType
  name: string
}

export interface SetAgentCostRatePayload {
  agent_id: number
  group: string
  rate: number
}

export interface ReviewWithdrawPayload {
  approve: boolean
  note: string
  payment_ref: string
}

export type AgentAdminAction = 'freeze' | 'unfreeze' | 'promote'

export type AgentAdminDialogType = 'create' | 'pricing' | AgentAdminAction
