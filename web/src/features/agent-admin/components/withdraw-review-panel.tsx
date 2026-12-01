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
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { TimestampCell } from '@/components/activity-time-cell'
import {
  StaticDataTable,
  type StaticDataTableColumn,
} from '@/components/data-table'
import { LongText } from '@/components/long-text'
import { Button } from '@/components/ui/button'
import { formatQuotaWithCurrency } from '@/lib/currency'
import { useSystemConfigStore } from '@/stores/system-config-store'

import { listPendingWithdraws } from '../api'
import type { AgentAdminWithdrawRow } from '../types'
import { WithdrawReviewDialog } from './withdraw-review-dialog'

const WITHDRAW_PAGE_SIZE = 20

type ReviewTarget = {
  row: AgentAdminWithdrawRow
  approve: boolean
}

export function WithdrawReviewPanel() {
  const { t } = useTranslation()
  const currency = useSystemConfigStore((state) => state.config.currency)
  const [page, setPage] = useState(1)
  const [target, setTarget] = useState<ReviewTarget | null>(null)

  const withdrawsQuery = useQuery({
    queryKey: ['agent-admin', 'withdraws', page],
    queryFn: () => listPendingWithdraws(page, WITHDRAW_PAGE_SIZE),
    placeholderData: (previousData) => previousData,
  })

  const rows = withdrawsQuery.data ?? []
  const hasNextPage = rows.length === WITHDRAW_PAGE_SIZE

  const columns = useMemo<StaticDataTableColumn<AgentAdminWithdrawRow>[]>(
    () => [
      {
        id: 'id',
        header: t('ID'),
        cell: (row) => <span className='text-sm tabular-nums'>#{row.id}</span>,
      },
      {
        id: 'agent',
        header: t('Agent'),
        cell: (row) => (
          <div className='flex flex-col gap-1'>
            <span className='text-sm tabular-nums'>#{row.agent_id}</span>
            <span className='text-muted-foreground text-xs tabular-nums'>
              {t('User ID')}: {row.owner_user_id}
            </span>
          </div>
        ),
      },
      {
        id: 'amount',
        header: t('Amount'),
        cell: (row) => (
          <span className='text-sm tabular-nums'>
            {formatQuotaWithCurrency(row.quota)}
          </span>
        ),
      },
      {
        id: 'payee_info',
        header: t('Payee info'),
        cell: (row) => (
          <LongText className='max-w-[240px]'>{row.payee_info}</LongText>
        ),
      },
      {
        id: 'created_at',
        header: t('Created At'),
        cell: (row) => (
          <TimestampCell
            timestamp={row.created_at}
            format='absolute'
            justNowLabel={t('Just now')}
          />
        ),
      },
      {
        id: 'actions',
        header: t('Actions'),
        cell: (row) => (
          <div className='flex items-center gap-2'>
            <Button size='sm' onClick={() => setTarget({ row, approve: true })}>
              {t('Approve')}
            </Button>
            <Button
              size='sm'
              variant='destructive'
              onClick={() => setTarget({ row, approve: false })}
            >
              {t('Reject')}
            </Button>
          </div>
        ),
      },
    ],
    // formatQuotaWithCurrency reads the currency configuration from the store.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t, currency]
  )

  return (
    <div className='flex flex-col gap-3'>
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <p className='text-muted-foreground text-sm'>
          {t('Withdrawal requests waiting for platform review.')}
        </p>
        <Button
          size='sm'
          variant='outline'
          disabled={withdrawsQuery.isFetching}
          onClick={() => void withdrawsQuery.refetch()}
        >
          {t('Refresh')}
        </Button>
      </div>

      <StaticDataTable
        columns={columns}
        data={rows}
        getRowKey={(row) => row.id}
        empty={!withdrawsQuery.isLoading && rows.length === 0}
        emptyContent={t('No pending withdrawals')}
      />

      <div className='flex items-center justify-end gap-2'>
        <Button
          size='sm'
          variant='outline'
          disabled={page === 1}
          onClick={() => setPage((current) => current - 1)}
        >
          {t('Previous')}
        </Button>
        <Button
          size='sm'
          variant='outline'
          disabled={!hasNextPage}
          onClick={() => setPage((current) => current + 1)}
        >
          {t('Next')}
        </Button>
      </div>

      {target && (
        <WithdrawReviewDialog
          row={target.row}
          approve={target.approve}
          onClose={() => setTarget(null)}
        />
      )}
    </div>
  )
}
