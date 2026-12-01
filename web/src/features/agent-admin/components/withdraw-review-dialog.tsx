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
import { Textarea } from '@/components/ui/textarea'
import { formatQuotaWithCurrency } from '@/lib/currency'
import { handleServerError } from '@/lib/handle-server-error'

import { reviewWithdraw } from '../api'
import type { AgentAdminWithdrawRow } from '../types'

export function WithdrawReviewDialog(props: {
  row: AgentAdminWithdrawRow
  approve: boolean
  onClose: () => void
}) {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const [note, setNote] = useState('')
  const [paymentRef, setPaymentRef] = useState('')

  const reviewMutation = useMutation({
    mutationFn: () =>
      reviewWithdraw(props.row.id, {
        approve: props.approve,
        note: note.trim(),
        payment_ref: paymentRef.trim(),
      }),
    onSuccess: () => {
      toast.success(
        props.approve ? t('Withdrawal approved') : t('Withdrawal rejected')
      )
      void queryClient.invalidateQueries({
        queryKey: ['agent-admin', 'withdraws'],
      })
      props.onClose()
    },
    onError: (error) => {
      handleServerError(error, t('Failed to review withdrawal'))
    },
  })

  const handleSubmit = () => {
    if (!props.approve && !note.trim()) {
      toast.error(t('Enter a reason for rejection'))
      return
    }
    reviewMutation.mutate()
  }

  return (
    <Dialog
      open
      onOpenChange={(isOpen) => {
        if (!isOpen) props.onClose()
      }}
      title={props.approve ? t('Approve withdrawal') : t('Reject withdrawal')}
      description={`${t('Amount')}: ${formatQuotaWithCurrency(props.row.quota)} · ${t('Payee info')}: ${props.row.payee_info}`}
      footer={
        <>
          <Button variant='outline' onClick={props.onClose}>
            {t('Cancel')}
          </Button>
          <Button
            variant={props.approve ? 'default' : 'destructive'}
            onClick={handleSubmit}
            disabled={reviewMutation.isPending}
          >
            {props.approve ? t('Approve') : t('Reject')}
          </Button>
        </>
      }
    >
      <div className='flex flex-col gap-4'>
        {props.approve && (
          <div className='flex flex-col gap-1'>
            <Label htmlFor='withdraw-payment-ref'>
              {t('Payment reference')}
            </Label>
            <Input
              id='withdraw-payment-ref'
              value={paymentRef}
              onChange={(event) => setPaymentRef(event.target.value)}
            />
          </div>
        )}
        <div className='flex flex-col gap-1'>
          <Label htmlFor='withdraw-review-note'>{t('Review note')}</Label>
          <Textarea
            id='withdraw-review-note'
            value={note}
            rows={3}
            placeholder={
              props.approve
                ? t('Optional note kept for the audit log')
                : t('Explain why this withdrawal is rejected')
            }
            onChange={(event) => setNote(event.target.value)}
          />
        </div>
      </div>
    </Dialog>
  )
}
