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
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { searchUsers } from '@/features/users/api'
import type { User } from '@/features/users/types'
import { useDebounce } from '@/hooks'
import { requireServerSuccess } from '@/lib/server-error-message'

export function AgentUserPicker(props: {
  selectedUser: User | null
  onSelect: (user: User) => void
}) {
  const { t } = useTranslation()
  const [keyword, setKeyword] = useState('')
  const debouncedKeyword = useDebounce(keyword.trim(), 400)

  const usersQuery = useQuery({
    queryKey: ['users', 'search', debouncedKeyword],
    queryFn: async () => {
      const result = await searchUsers({
        keyword: debouncedKeyword,
        p: 1,
        page_size: 10,
      })
      requireServerSuccess(result)
      return result.data?.items ?? []
    },
    enabled: debouncedKeyword.length > 0,
  })

  return (
    <div className='flex flex-col gap-1'>
      <Label htmlFor='agent-create-user'>{t('User')}</Label>
      <Input
        id='agent-create-user'
        value={keyword}
        placeholder={t('Search users by username')}
        onChange={(event) => setKeyword(event.target.value)}
      />
      {props.selectedUser && (
        <p className='text-sm'>
          {t('Selected user')}:{' '}
          <span className='font-medium'>{props.selectedUser.username}</span>
        </p>
      )}
      <div className='flex max-h-52 flex-col gap-1 overflow-y-auto'>
        {usersQuery.data?.map((user) => {
          const isSelected = props.selectedUser?.id === user.id
          return (
            <Button
              key={user.id}
              variant={isSelected ? 'secondary' : 'ghost'}
              className='justify-start'
              aria-pressed={isSelected}
              onClick={() => props.onSelect(user)}
            >
              {user.username}
              {user.display_name ? ` · ${user.display_name}` : ''}
            </Button>
          )
        })}
        {debouncedKeyword.length === 0 && (
          <p className='text-muted-foreground text-xs'>
            {t('Type a username to search for users.')}
          </p>
        )}
        {debouncedKeyword.length > 0 &&
          usersQuery.isSuccess &&
          usersQuery.data.length === 0 && (
            <p className='text-muted-foreground text-xs'>
              {t('No users found')}
            </p>
          )}
      </div>
    </div>
  )
}
