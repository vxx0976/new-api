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
import type {
  ColumnFiltersState,
  OnChangeFn,
  PaginationState,
} from '@tanstack/react-table'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { DataTablePage, useDataTable } from '@/components/data-table'

import { listAgents } from '../api'
import { getAgentStatusOptions, getAgentTypeOptions } from '../constants'
import { useAgentsColumns } from './agents-columns'

function readFirstFilterValue(
  columnFilters: ColumnFiltersState,
  columnId: string
): string {
  const value = columnFilters.find((filter) => filter.id === columnId)?.value
  if (Array.isArray(value)) return String(value[0] ?? '')
  return value === undefined ? '' : String(value)
}

export function AgentsTable() {
  const { t } = useTranslation()
  const columns = useAgentsColumns()
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 20,
  })
  const [globalFilter, setGlobalFilter] = useState('')
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])

  const handleGlobalFilterChange: OnChangeFn<string> = (updater) => {
    setGlobalFilter(updater)
    setPagination((current) => ({ ...current, pageIndex: 0 }))
  }

  const handleColumnFiltersChange: OnChangeFn<ColumnFiltersState> = (
    updater
  ) => {
    setColumnFilters(updater)
    setPagination((current) => ({ ...current, pageIndex: 0 }))
  }

  const keyword = globalFilter.trim()
  const status = readFirstFilterValue(columnFilters, 'status')
  const type = readFirstFilterValue(columnFilters, 'type')

  const agentsQuery = useQuery({
    queryKey: [
      'agent-admin',
      'agents',
      pagination.pageIndex + 1,
      pagination.pageSize,
      keyword,
      status,
      type,
    ],
    queryFn: () =>
      listAgents({
        page: pagination.pageIndex + 1,
        page_size: pagination.pageSize,
        keyword,
        status,
        type,
      }),
    placeholderData: (previousData) => previousData,
  })

  const { table } = useDataTable({
    data: agentsQuery.data?.items ?? [],
    columns,
    manualPagination: true,
    manualFiltering: true,
    pagination,
    onPaginationChange: setPagination,
    globalFilter,
    onGlobalFilterChange: handleGlobalFilterChange,
    columnFilters,
    onColumnFiltersChange: handleColumnFiltersChange,
    totalCount: agentsQuery.data?.total ?? 0,
  })

  return (
    <DataTablePage
      table={table}
      columns={columns}
      isLoading={agentsQuery.isLoading}
      isFetching={agentsQuery.isFetching}
      fixedHeight={false}
      applyHeaderSize
      emptyTitle={t('No agents found')}
      emptyDescription={t(
        'No agents available. Try adjusting your search or filters.'
      )}
      skeletonKeyPrefix='agents-skeleton'
      toolbarProps={{
        searchPlaceholder: t('Filter by agent name or owner...'),
        searchDebounceMs: 500,
        filters: [
          {
            columnId: 'status',
            title: t('Status'),
            options: getAgentStatusOptions(t),
            singleSelect: true,
          },
          {
            columnId: 'type',
            title: t('Type'),
            options: getAgentTypeOptions(t),
            singleSelect: true,
          },
        ],
      }}
    />
  )
}
