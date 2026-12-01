package middleware

import (
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/QuantumNous/new-api/common"
	"github.com/QuantumNous/new-api/constant"
	"github.com/gin-gonic/gin"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

// 解析器挂在 API 入口上，数据库未就绪时也必须放行：
// 这里按主站计价，与域名未命中白标等价，不能阻断任何请求。
func TestAgentDomainResolverPassesThroughWithoutDatabase(t *testing.T) {
	gin.SetMode(gin.TestMode)
	InvalidateAgentDomainCache()

	router := gin.New()
	router.Use(AgentDomainResolver())
	var seenAgentId int
	router.GET("/ping", func(c *gin.Context) {
		seenAgentId = common.GetContextKeyInt(c, constant.ContextKeyAgentId)
		c.Status(http.StatusOK)
	})

	req := httptest.NewRequest(http.MethodGet, "http://white-label.example.com/ping", nil)
	recorder := httptest.NewRecorder()
	require.NotPanics(t, func() { router.ServeHTTP(recorder, req) })

	assert.Equal(t, http.StatusOK, recorder.Code)
	assert.Zero(t, seenAgentId, "数据库不可用时不应解析出代理归属")
}

func TestNormalizeHostStripsPortAndTrailingDot(t *testing.T) {
	cases := map[string]string{
		"Example.COM:8080":    "example.com",
		"example.com.":        "example.com",
		"  Example.com:443  ": "example.com",
		"example.com":         "example.com",
		"":                    "",
		"[::1]:8080":          "::1",
	}
	for host, want := range cases {
		assert.Equal(t, want, normalizeHost(host), "host %q", host)
	}
}
