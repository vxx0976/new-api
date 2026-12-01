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
import { AGENT_STATUS } from '@/features/agent/types'

import type { AgentAdminAction, AgentAdminDialogType } from './types'

export const AGENT_ADMIN_STATUSES = {
  [AGENT_STATUS.ACTIVE]: {
    labelKey: 'Active',
    variant: 'success' as const,
  },
  [AGENT_STATUS.FROZEN]: {
    labelKey: 'Frozen',
    variant: 'warning' as const,
  },
  [AGENT_STATUS.SUSPENDED]: {
    labelKey: 'Terminated',
    variant: 'danger' as const,
  },
} as const

export const AGENT_ADMIN_TYPES = {
  reseller: {
    labelKey: 'Reseller',
    variant: 'info' as const,
  },
  affiliate: {
    labelKey: 'Affiliate',
    variant: 'neutral' as const,
  },
} as const

export function getAgentStatusOptions(t: (key: string) => string) {
  return [
    { label: t('Active'), value: String(AGENT_STATUS.ACTIVE) },
    { label: t('Frozen'), value: String(AGENT_STATUS.FROZEN) },
    { label: t('Terminated'), value: String(AGENT_STATUS.SUSPENDED) },
  ]
}

export const AGENT_TYPE_VALUES = ['reseller', 'affiliate'] as const

export function getAgentTypeOptions(t: (key: string) => string) {
  return AGENT_TYPE_VALUES.map((value) => ({
    label: t(AGENT_ADMIN_TYPES[value].labelKey),
    value,
  }))
}

/** Dialog titles and submit labels for the row-level agent actions. */
export const AGENT_ACTION_COPY: Record<
  AgentAdminAction,
  { titleKey: string; descKey: string; successKey: string; errorKey: string }
> = {
  freeze: {
    titleKey: 'Freeze agent',
    descKey: 'The agent and its downstream agents stop selling until unfrozen.',
    successKey: 'Agent frozen',
    errorKey: 'Failed to freeze agent',
  },
  unfreeze: {
    titleKey: 'Unfreeze agent',
    descKey: 'The agent can sell and settle normally again.',
    successKey: 'Agent unfrozen',
    errorKey: 'Failed to unfreeze agent',
  },
  promote: {
    titleKey: 'Promote downstream agents',
    descKey:
      'All direct downstream agents are promoted one tier with the same wholesale rates.',
    successKey: 'Downstream agents promoted',
    errorKey: 'Failed to promote downstream agents',
  },
}

export function isAgentAdminAction(
  value: AgentAdminDialogType
): value is AgentAdminAction {
  return value === 'freeze' || value === 'unfreeze' || value === 'promote'
}
