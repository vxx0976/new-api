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
import React, { useState } from 'react'

import useDialogState from '@/hooks/use-dialog'

import type { AgentAdminDialogType, AgentAdminRow } from '../types'

type AgentAdminContextType = {
  open: AgentAdminDialogType | null
  setOpen: (value: AgentAdminDialogType | null) => void
  currentAgent: AgentAdminRow | null
  setCurrentAgent: React.Dispatch<React.SetStateAction<AgentAdminRow | null>>
}

const AgentAdminContext = React.createContext<AgentAdminContextType | null>(
  null
)

export function AgentAdminProvider(props: { children: React.ReactNode }) {
  const [open, setOpen] = useDialogState<AgentAdminDialogType>(null)
  const [currentAgent, setCurrentAgent] = useState<AgentAdminRow | null>(null)

  return (
    <AgentAdminContext value={{ open, setOpen, currentAgent, setCurrentAgent }}>
      {props.children}
    </AgentAdminContext>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAgentAdmin() {
  const context = React.useContext(AgentAdminContext)

  if (!context) {
    throw new Error('useAgentAdmin has to be used within <AgentAdminProvider>')
  }

  return context
}
