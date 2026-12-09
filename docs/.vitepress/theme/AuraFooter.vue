<script setup lang="ts">
const year = new Date().getFullYear()
</script>

<template>
  <footer class="aura-footer">
    <div class="aura-footer-inner">
      <div class="aura-footer-grid">
        <div class="aura-footer-col">
          <h4 class="aura-footer-title">在企业微信联系我们</h4>
          <img
            class="aura-footer-qr"
            src="https://docs-assets.bucket.uciu.cn/wechat-work-group.jpg"
            alt="企业微信"
            loading="lazy"
          />
        </div>

        <div class="aura-footer-col">
          <h4 class="aura-footer-title">社区</h4>
          <ul class="aura-footer-links">
            <li>
              <a href="mailto:nrtun-feedback@yunvon.com">邮箱</a>
            </li>
            <li>
              <a
                href="https://qm.qq.com/q/yvjuIQj1LM"
                target="_blank"
                rel="noopener noreferrer"
              >
                QQ用户交流群
              </a>
            </li>
            <li>
              <a
                href="https://discord.gg/uhGrgJpx"
                target="_blank"
                rel="noopener noreferrer"
              >
                Discord
              </a>
            </li>
          </ul>
        </div>

        <div class="aura-footer-col">
          <h4 class="aura-footer-title">更多</h4>
          <ul class="aura-footer-links">
            <li>
              <a
                href="https://console.nrtun.com"
                target="_blank"
                rel="noopener noreferrer"
              >
                控制台
              </a>
            </li>
            <li>
              <a
                href="https://github.com/YunvonNetwork/NrtunDocs"
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div class="aura-footer-bottom">
        Copyright © {{ year }} Yunvon Interconnections. All rights reserved.
      </div>
    </div>
  </footer>
</template>

<style scoped>
.aura-footer {
  border-top: 1px solid var(--nt-border);
  background: var(--nt-surface);
  padding: 40px 24px 28px;
  color: var(--nt-text-secondary);
}

.aura-footer-inner {
  max-width: 1152px;
  margin: 0 auto;
}

.aura-footer-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 32px;
  margin-bottom: 32px;
}

.aura-footer-title {
  margin: 0 0 12px;
  font-size: 13px;
  font-weight: 600;
  color: var(--nt-text);
  letter-spacing: 0.01em;
}

.aura-footer-qr {
  width: 120px;
  height: auto;
  border-radius: var(--nt-radius-sm);
  border: 1px solid var(--nt-border);
  box-shadow: var(--nt-shadow-xs);
  display: block;
}

.aura-footer-links {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.aura-footer-links a {
  font-size: 14px;
  color: var(--nt-text-secondary);
  text-decoration: none;
  transition: color 0.18s var(--nt-ease);
}

.aura-footer-links a:hover {
  color: var(--nt-accent);
}

.aura-footer-bottom {
  padding-top: 20px;
  border-top: 1px solid var(--nt-border);
  font-size: 13px;
  color: var(--nt-text-tertiary);
  text-align: center;
}

@media (max-width: 640px) {
  .aura-footer-grid {
    grid-template-columns: 1fr;
    gap: 24px;
  }
}
</style>
