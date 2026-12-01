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
import type { User } from '@/features/users/types'
import { handleServerError } from '@/lib/handle-server-error'

import { createPlatformAgent } from '../api'
import { getAgentTypeOptions } from '../constants'
import type { AgentType, CreatePlatformAgentPayload } from '../types'
import { useAgentAdmin } from './agent-admin-provider'
import { AgentUserPicker } from './agent-user-picker'

export function AgentCreateDialog() {
  const { open, setOpen } = useAgentAdmin()

  if (open !== 'create') {
    return null
  }

  return <AgentCreateDialogContent onClose={() => setOpen(null)} />
}

function AgentCreateDialogContent(props: { onClose: () => void }) {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [type, setType] = useState<AgentType>('reseller')
  const [name, setName] = useState('')

  const createMutation = useMutation({
    mutationFn: (payload: CreatePlatformAgentPayload) =>
      createPlatformAgent(payload),
    onSuccess: () => {
      toast.success(t('Agent created'))
      void queryClient.invalidateQueries({
        queryKey: ['agent-admin', 'agents'],
      })
      props.onClose()
    },
    onError: (error) => {
      handleServerError(error, t('Failed to create agent'))
    },
  })

  const handleSubmit = () => {
    if (!selectedUser) {
      toast.error(t('Select a user first'))
      return
    }
    if (!name.trim()) {
      toast.error(t('Enter an agent name'))
      return
    }
    createMutation.mutate({
      user_id: selectedUser.id,
      type,
      name: name.trim(),
    })
  }

  return (
    <Dialog
      open
      onOpenChange={(isOpen) => {
        if (!isOpen) props.onClose()
      }}
      title={t('Create platform agent')}
      description={t(
        'Enroll a user as a platform-direct agent. Resellers can price their own downstream agents; affiliates only earn rebates.'
      )}
      footer={
        <>
          <Button variant='outline' onClick={props.onClose}>
            {t('Cancel')}
          </Button>
          <Button onClick={handleSubmit} disabled={createMutation.isPending}>
            {t('Create')}
          </Button>
        </>
      }
    >
      <div className='flex flex-col gap-4'>
        <AgentUserPicker
          selectedUser={selectedUser}
          onSelect={setSelectedUser}
        />

        <div className='flex flex-col gap-1'>
          <Label htmlFor='agent-create-type'>{t('Type')}</Label>
          <Select
            items={getAgentTypeOptions(t)}
            value={type}
            onValueChange={(value) => {
              if (value) setType(value)
            }}
          >
            <SelectTrigger id='agent-create-type' className='w-full'>
              <SelectValue placeholder={t('Select a type')} />
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false}>
              <SelectGroup>
                <SelectItem value='reseller'>{t('Reseller')}</SelectItem>
                <SelectItem value='affiliate'>{t('Affiliate')}</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        <div className='flex flex-col gap-1'>
          <Label htmlFor='agent-create-name'>{t('Name')}</Label>
          <Input
            id='agent-create-name'
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </div>
      </div>
    </Dialog>
  )
}
