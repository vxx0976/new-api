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
import { useEffect, useState } from 'react'

import { getSelfAgent } from './api'

// 模块级缓存：侧边栏每次挂载都问一次没必要，一个页面生命周期问一次就够。
let cached: boolean | null = null
let inFlight: Promise<boolean> | null = null

function resolveIsAgent(): Promise<boolean> {
  if (cached !== null) return Promise.resolve(cached)
  if (!inFlight) {
    inFlight = getSelfAgent()
      .then((data) => {
        cached = Boolean(data.is_agent)
        return cached
      })
      .catch(() => false)
      .finally(() => {
        inFlight = null
      })
  }
  return inFlight
}

/** 清掉缓存，开通/注销代理之后调用。 */
export function invalidateIsAgent() {
  cached = null
}

/**
 * 当前登录用户是否拥有代理。用于决定侧边栏要不要显示「代理后台」入口——
 * 非代理看到这个入口只会点进一个"你不是代理"的空页面，属于噪音。
 */
export function useIsAgent(): boolean {
  const [isAgent, setIsAgent] = useState(cached ?? false)

  useEffect(() => {
    let alive = true
    void resolveIsAgent().then((value) => {
      if (alive) setIsAgent(value)
    })
    return () => {
      alive = false
    }
  }, [])

  return isAgent
}
