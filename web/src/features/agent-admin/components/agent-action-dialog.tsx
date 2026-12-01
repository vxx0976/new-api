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
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

import { ConfirmDialog } from '@/components/confirm-dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { handleServerError } from '@/lib/handle-server-error'

import { freezeAgent, promoteAgent, unfreezeAgent } from '../api'
import { AGENT_ACTION_COPY, isAgentAdminAction } from '../constants'
import type { AgentAdminAction } from '../types'
import { useAgentAdmin } from './agent-admin-provider'

async function runAgentAction(
  action: AgentAdminAction,
  agentId: number,
  note: string
): Promise<number> {
  if (action === 'freeze') return freezeAgent(agentId, note)
  if (action === 'unfreeze') return unfreezeAgent(agentId, note)
  return promoteAgent(agentId, note)
}

export function AgentActionDialog() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const { open, setOpen, currentAgent } = useAgentAdmin()
  const [note, setNote] = useState('')

  const action = open !== null && isAgentAdminAction(open) ? open : null

  const actionMutation = useMutation({
    mutationFn: (input: {
      action: AgentAdminAction
      agentId: number
      note: string
    }) => runAgentAction(input.action, input.agentId, input.note),
    onSuccess: (_affected, input) => {
      toast.success(t(AGENT_ACTION_COPY[input.action].successKey))
      void queryClient.invalidateQueries({
        queryKey: ['agent-admin', 'agents'],
      })
      setOpen(null)
      setNote('')
    },
    onError: (error, input) => {
      handleServerError(error, t(AGENT_ACTION_COPY[input.action].errorKey))
    },
  })

  if (!action || !currentAgent) {
    return null
  }

  const copy = AGENT_ACTION_COPY[action]

  return (
    <ConfirmDialog
      open
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          setOpen(null)
          setNote('')
        }
      }}
      title={t(copy.titleKey)}
      desc={
        <>
          {t(copy.descKey)}{' '}
          <span className='font-semibold'>{currentAgent.name}</span>
        </>
      }
      confirmText={t(copy.titleKey)}
      isLoading={actionMutation.isPending}
      destructive={action === 'freeze'}
      handleConfirm={() =>
        actionMutation.mutate({
          action,
          agentId: currentAgent.id,
          note: note.trim(),
        })
      }
    >
      <div className='flex flex-col gap-1'>
        <Label htmlFor='agent-action-note'>{t('Note')}</Label>
        <Textarea
          id='agent-action-note'
          value={note}
          rows={3}
          placeholder={t('Optional note kept for the audit log')}
          onChange={(event) => setNote(event.target.value)}
        />
      </div>
    </ConfirmDialog>
  )
}
