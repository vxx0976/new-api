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
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

import { Dialog } from '@/components/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { handleServerError } from '@/lib/handle-server-error'

import { getAgentPricing, setAgentCostRate } from '../api'
import type { AgentAdminRow } from '../types'
import { useAgentAdmin } from './agent-admin-provider'

export function AgentPricingDialog() {
  const { open, setOpen, currentAgent } = useAgentAdmin()

  if (open !== 'pricing' || !currentAgent) {
    return null
  }

  return (
    <AgentPricingDialogContent
      agent={currentAgent}
      onClose={() => setOpen(null)}
    />
  )
}

function AgentPricingDialogContent(props: {
  agent: AgentAdminRow
  onClose: () => void
}) {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const [group, setGroup] = useState('')
  const [rate, setRate] = useState('')

  const pricingQuery = useQuery({
    queryKey: ['agent-admin', 'pricing', props.agent.id],
    queryFn: () => getAgentPricing(props.agent.id),
  })

  const groups = pricingQuery.data?.groups ?? []
  const activeGroup = group || groups[0] || ''
  const activeRow = pricingQuery.data?.rows.find(
    (row) => row.group === activeGroup
  )

  const saveMutation = useMutation({
    mutationFn: (payload: { group: string; rate: number }) =>
      setAgentCostRate({
        agent_id: props.agent.id,
        group: payload.group,
        rate: payload.rate,
      }),
    onSuccess: () => {
      toast.success(t('Cost rate saved'))
      void queryClient.invalidateQueries({
        queryKey: ['agent-admin', 'pricing', props.agent.id],
      })
      void queryClient.invalidateQueries({
        queryKey: ['agent-admin', 'agents'],
      })
      props.onClose()
    },
    onError: (error) => {
      handleServerError(error, t('Failed to save cost rate'))
    },
  })

  const handleSubmit = () => {
    const value = Number(rate)
    if (!activeGroup) {
      toast.error(t('Select a group first'))
      return
    }
    if (!Number.isFinite(value) || value <= 0) {
      toast.error(t('Rate must be greater than 0'))
      return
    }
    saveMutation.mutate({ group: activeGroup, rate: value })
  }

  return (
    <Dialog
      open
      onOpenChange={(isOpen) => {
        if (!isOpen) props.onClose()
      }}
      title={t('Agent pricing')}
      description={t(
        'The cost rate is the wholesale multiplier this agent pays the platform for the selected group.'
      )}
      footer={
        <>
          <Button variant='outline' onClick={props.onClose}>
            {t('Cancel')}
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={saveMutation.isPending || pricingQuery.isLoading}
          >
            {t('Save')}
          </Button>
        </>
      }
    >
      <div className='flex flex-col gap-4'>
        <div className='flex flex-col gap-1'>
          <Label htmlFor='agent-pricing-group'>{t('Group')}</Label>
          <Select
            items={groups.map((item) => ({ value: item, label: item }))}
            value={activeGroup}
            onValueChange={(value) => {
              setGroup(value ?? '')
              setRate('')
            }}
          >
            <SelectTrigger id='agent-pricing-group' className='w-full'>
              <SelectValue placeholder={t('Select a group')} />
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false}>
              <SelectGroup>
                {groups.map((item) => (
                  <SelectItem key={item} value={item}>
                    {item}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        <div className='text-muted-foreground flex flex-col gap-1 text-sm'>
          <span>
            {t('Current cost rate')}:{' '}
            <span className='text-foreground tabular-nums'>
              {activeRow ? activeRow.cost_rate : '-'}
            </span>
          </span>
          {activeRow && activeRow.pending_effective_at > 0 && (
            <span>
              {t('Pending cost rate')}:{' '}
              <span className='text-foreground tabular-nums'>
                {activeRow.pending_cost_rate}
              </span>
            </span>
          )}
        </div>

        <div className='flex flex-col gap-1'>
          <Label htmlFor='agent-pricing-rate'>{t('New cost rate')}</Label>
          <Input
            id='agent-pricing-rate'
            inputMode='decimal'
            value={rate}
            placeholder={t('e.g. 0.9')}
            onChange={(event) => setRate(event.target.value)}
          />
        </div>
      </div>
    </Dialog>
  )
}
