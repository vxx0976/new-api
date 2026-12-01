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
import type { Row } from '@tanstack/react-table'
import { ArrowUp, CircleDollarSign, Snowflake, Sun } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { DataTableRowActionMenu } from '@/components/data-table/core/row-action-menu'
import {
  DropdownMenuItem,
  DropdownMenuShortcut,
} from '@/components/ui/dropdown-menu'
import { AGENT_STATUS } from '@/features/agent/types'

import type { AgentAdminDialogType, AgentAdminRow } from '../types'
import { useAgentAdmin } from './agent-admin-provider'

interface AgentsRowActionsProps {
  row: Row<AgentAdminRow>
}

export function AgentsRowActions(props: AgentsRowActionsProps) {
  const { t } = useTranslation()
  const { setOpen, setCurrentAgent } = useAgentAdmin()
  const agent = props.row.original
  const isFrozen = agent.status === AGENT_STATUS.FROZEN

  const openDialog = (dialog: AgentAdminDialogType) => {
    setCurrentAgent(agent)
    setOpen(dialog)
  }

  return (
    <div className='-ml-1.5 flex items-center'>
      <DataTableRowActionMenu
        ariaLabel={t('Open menu')}
        contentClassName='w-52'
      >
        <DropdownMenuItem onClick={() => openDialog('pricing')}>
          {t('Pricing')}
          <DropdownMenuShortcut>
            <CircleDollarSign size={16} />
          </DropdownMenuShortcut>
        </DropdownMenuItem>
        {isFrozen ? (
          <DropdownMenuItem onClick={() => openDialog('unfreeze')}>
            {t('Unfreeze')}
            <DropdownMenuShortcut>
              <Sun size={16} />
            </DropdownMenuShortcut>
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem onClick={() => openDialog('freeze')}>
            {t('Freeze')}
            <DropdownMenuShortcut>
              <Snowflake size={16} />
            </DropdownMenuShortcut>
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onClick={() => openDialog('promote')}>
          {t('Promote')}
          <DropdownMenuShortcut>
            <ArrowUp size={16} />
          </DropdownMenuShortcut>
        </DropdownMenuItem>
      </DataTableRowActionMenu>
    </div>
  )
}
