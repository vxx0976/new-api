package middleware

import (
	"errors"
	"net"
	"strings"
	"sync"

	"gorm.io/gorm"

	"github.com/QuantumNous/new-api/common"
	"github.com/QuantumNous/new-api/constant"
	"github.com/QuantumNous/new-api/model"
	"github.com/gin-gonic/gin"
)

const agentDomainCacheTTLSeconds int64 = 60

type agentDomainCacheEntry struct {
	agentId   int // 0 表示该域名不属于任何代理，负缓存
	expiresAt int64
}

var (
	agentDomainCacheMu sync.RWMutex
	agentDomainCache   = map[string]agentDomainCacheEntry{}
)

// InvalidateAgentDomainCache 在绑定、解绑、验证域名之后清空解析缓存。
func InvalidateAgentDomainCache() {
	agentDomainCacheMu.Lock()
	agentDomainCache = map[string]agentDomainCacheEntry{}
	agentDomainCacheMu.Unlock()
}

// AgentDomainResolver 按 Host 解析白标域名，命中则把代理 id 注入 context。
//
// 未命中同样写入缓存（负缓存）：否则拿任意不存在的域名刷接口就能把每个请求都打到数据库。
func AgentDomainResolver() func(c *gin.Context) {
	return func(c *gin.Context) {
		host := normalizeHost(c.Request.Host)
		if host != "" {
			if agentId := resolveAgentIdByHost(host); agentId > 0 {
				common.SetContextKey(c, constant.ContextKeyAgentId, agentId)
			}
		}
		c.Next()
	}
}

func normalizeHost(host string) string {
	host = strings.TrimSpace(strings.ToLower(host))
	if host == "" {
		return ""
	}
	if h, _, err := net.SplitHostPort(host); err == nil {
		host = h
	}
	return strings.TrimSuffix(host, ".")
}

func resolveAgentIdByHost(host string) int {
	now := common.GetTimestamp()
	agentDomainCacheMu.RLock()
	entry, ok := agentDomainCache[host]
	agentDomainCacheMu.RUnlock()
	if ok && entry.expiresAt > now {
		return entry.agentId
	}

	// 数据库未就绪时直接放行：此时按主站计价，与域名未命中白标等价，
	// 不应该因为查不到归属就阻断整个 API 入口。
	if model.DB == nil {
		return 0
	}
	row, err := model.GetVerifiedAgentDomain(host)
	if err != nil && !errors.Is(err, gorm.ErrRecordNotFound) {
		// 连接抖动之类的查询失败不写缓存，否则一次失败会把该域名当成
		// 非白标域名缓存一整个 TTL，期间品牌与归属全部丢失。
		return 0
	}
	agentId := 0
	if row != nil {
		agentId = row.AgentId
	}
	agentDomainCacheMu.Lock()
	agentDomainCache[host] = agentDomainCacheEntry{agentId: agentId, expiresAt: now + agentDomainCacheTTLSeconds}
	agentDomainCacheMu.Unlock()
	return agentId
}
