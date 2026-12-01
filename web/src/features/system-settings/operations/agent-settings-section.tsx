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
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import * as z from 'zod'

import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'

import {
  SettingsForm,
  SettingsSwitchContent,
  SettingsSwitchItem,
} from '../components/settings-form-layout'
import { SettingsPageFormActions } from '../components/settings-page-context'
import { SettingsSection } from '../components/settings-section'
import { useResetForm } from '../hooks/use-reset-form'
import { useUpdateOption } from '../hooks/use-update-option'
import { safeNumberFieldProps } from '../utils/numeric-field'

const agentSchema = z.object({
  agent_setting: z.object({
    enabled: z.boolean(),
    cost_raise_delay_hours: z.coerce.number().int().min(1),
    earnings_window_hours: z.coerce.number().int().min(1),
    min_withdraw_quota: z.coerce.number().int().min(0),
  }),
})

type AgentFormInput = z.input<typeof agentSchema>
type AgentFormValues = z.output<typeof agentSchema>

type FlatAgentDefaults = {
  'agent_setting.enabled': boolean
  'agent_setting.cost_raise_delay_hours': number
  'agent_setting.earnings_window_hours': number
  'agent_setting.min_withdraw_quota': number
}

type AgentSettingsSectionProps = {
  defaultValues: FlatAgentDefaults
}

function toFormDefaults(
  defaults: AgentSettingsSectionProps['defaultValues']
): AgentFormInput {
  return {
    agent_setting: {
      enabled: defaults['agent_setting.enabled'],
      cost_raise_delay_hours: defaults['agent_setting.cost_raise_delay_hours'],
      earnings_window_hours: defaults['agent_setting.earnings_window_hours'],
      min_withdraw_quota: defaults['agent_setting.min_withdraw_quota'],
    },
  }
}

function toFlatValues(values: AgentFormValues): FlatAgentDefaults {
  return {
    'agent_setting.enabled': values.agent_setting.enabled,
    'agent_setting.cost_raise_delay_hours':
      values.agent_setting.cost_raise_delay_hours,
    'agent_setting.earnings_window_hours':
      values.agent_setting.earnings_window_hours,
    'agent_setting.min_withdraw_quota': values.agent_setting.min_withdraw_quota,
  }
}

export function AgentSettingsSection(props: AgentSettingsSectionProps) {
  const { t } = useTranslation()
  const updateOption = useUpdateOption()
  const formDefaults = toFormDefaults(props.defaultValues)

  const form = useForm<AgentFormInput, unknown, AgentFormValues>({
    resolver: zodResolver(agentSchema),
    defaultValues: formDefaults,
  })

  useResetForm(form, formDefaults)

  const onSubmit = async (values: AgentFormValues) => {
    const next = toFlatValues(values)
    const updates = (
      Object.keys(next) as Array<keyof FlatAgentDefaults>
    ).filter((key) => next[key] !== props.defaultValues[key])

    if (updates.length === 0) {
      toast.info(t('No changes to save'))
      return
    }

    for (const key of updates) {
      await updateOption.mutateAsync({ key, value: next[key] })
    }
  }

  return (
    <SettingsSection title={t('Agent Program')}>
      <Form {...form}>
        <SettingsForm onSubmit={form.handleSubmit(onSubmit)}>
          <SettingsPageFormActions
            onSave={form.handleSubmit(onSubmit)}
            isSaving={updateOption.isPending}
          />
          <FormField
            control={form.control}
            name='agent_setting.enabled'
            render={({ field }) => (
              <SettingsSwitchItem>
                <SettingsSwitchContent>
                  <FormLabel>{t('Enable Agent Program')}</FormLabel>
                  <FormDescription>
                    {t(
                      'Apply agent pricing to requests. When off, every user is billed at the platform group ratio.'
                    )}
                  </FormDescription>
                </SettingsSwitchContent>
                <FormControl>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
              </SettingsSwitchItem>
            )}
          />

          <FormField
            control={form.control}
            name='agent_setting.cost_raise_delay_hours'
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('Cost increase delay (hours)')}</FormLabel>
                <FormControl>
                  <Input
                    type='number'
                    min={1}
                    step={1}
                    {...safeNumberFieldProps(field)}
                  />
                </FormControl>
                <FormDescription>
                  {t(
                    'Delay before a raised upstream cost takes effect, so downstream agents get a window to adjust their own prices.'
                  )}
                </FormDescription>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name='agent_setting.earnings_window_hours'
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  {t('Earnings aggregation window (hours)')}
                </FormLabel>
                <FormControl>
                  <Input
                    type='number'
                    min={1}
                    step={1}
                    {...safeNumberFieldProps(field)}
                  />
                </FormControl>
                <FormDescription>
                  {t(
                    'Within one window the same agent and customer share a single ledger entry, which keeps deep agent chains from amplifying writes.'
                  )}
                </FormDescription>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name='agent_setting.min_withdraw_quota'
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('Minimum withdrawal amount')}</FormLabel>
                <FormControl>
                  <Input
                    type='number'
                    min={0}
                    step={1}
                    {...safeNumberFieldProps(field)}
                  />
                </FormControl>
                <FormDescription>{t('Zero means no minimum.')}</FormDescription>
              </FormItem>
            )}
          />
        </SettingsForm>
      </Form>
    </SettingsSection>
  )
}
