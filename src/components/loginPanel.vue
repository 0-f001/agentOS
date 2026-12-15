
<template>
  <div class="login-panel">
<!--    右上角语言切换-->
    <div class="top-bar">
      <div class="lang-switch" @click="toggleLang">
        <svg class="icon" viewBox="0 0 24 24" width="14" height="14">
          <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/>
          <path d="M3 12h18M12 3c2.5 2.5 3.5 6 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-6-3.5-9s1-6.5 3.5-9z" fill="none" stroke="currentColor" stroke-width="1.6"/>
        </svg>
        <span>{{ lang === 'zh' ? 'EN' : '中文' }}</span>
      </div>
    </div>

<!--    标题区-->
    <header class="panel-header">
      <h1 class="title">登录 / 注册</h1>
      <p class="subtitle">使用账号密码登录，或用手机号一步登录 / 注册</p>
    </header>

<!--    Tab 切换-->
    <div class="tab-switch">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        type="button"
        class="tab-item"
        :class="{ active: activeTab === tab.key }"
        @click="activeTab = tab.key">{{tab.label}}</button>
    </div>
<!--    表单区-->
    <form class="login-form" @submit.prevent="handleSubmit">
<!--      手机号登录-->
      <template v-if="activeTab === 'phone'">
        <div class="form-item">
          <label class="form-label" for="phone">手机号</label>
          <div class="phone-row">
            <div class="country-select" ref="countrySelectRef" @click.stop="showCountryMenu = !showCountryMenu">
              <span>{{ selectedCountry.code }}</span>
              <svg class="chevron" viewBox="0 0 24 24" width="12" height="12">
                <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              </svg>
<!--              区号下拉-->
              <transition name="fade">
                <ul v-if="showCountryMenu" class="country-menu">
                  <li
                    v-for="c in countries"
                    :key="c.code"
                    :class="{ selected: c.code === selectedCountry.code }"
                    @click.stop="selectedCountry = c; showCountryMenu = false"
                  >
                    {{ c.code }} {{ c.name }}
                  </li>
                </ul>
              </transition>
            </div>
            <input
              id="phone"
              v-model.trim="form.phone"
              class="form-input"
              type="tel"
              maxlength="11"
              placeholder="请输入手机号"
              @input="form.phone = form.phone.replace(/\D/g, '')"
            />
          </div>
        </div>
        <div class="form-item">
          <label class="form-label" for="smsCode">短信验证码</label>
          <div class="code-row">
            <input
              id="smsCode"
              v-model.trim="form.smsCode"
              class="form-input"
              type="text"
              maxlength="6"
              placeholder="请输入验证码"
              @input="form.smsCode = form.smsCode.replace(/\D/g, '')"
            />
            <button type="button" class="send-code-btn" :disabled="countdown > 0" @click="sendCode">
              {{ countdown > 0 ? `${countdown}s后重发` : '发送验证码' }}
            </button>
          </div>
        </div>
      </template>
<!--      账号密码登录-->
      <template v-else>
        <div class="form-item">
          <label class="form-label" for="account">手机号 / 账号</label>
          <input id="account" v-model.trim="form.account" class="form-input" placeholder="请输入手机号或账号" />
        </div>
        <div class="form-item">
          <label class="form-label" for="password">密码</label>
          <input id="password" v-model="form.password" class="form-input" type="password" placeholder="请输入密码" />
        </div>
      </template>
      <button type="submit" class="submit-btn">{{ activeTab === 'password' ? '登录' : '下一步' }}</button>
    </form>
    <!-- 底部协议 -->
    <p class="agreement">
      登录 / 注册即代表您同意
      <a href="javascript:;" class="link">我们的 用户协议</a>
      和
      <a href="javascript:;" class="link">隐私政策</a>
    </p>
  </div>
</template>


<script setup>

import { useRouter } from 'vue-router'
import { loginByPhone, loginByPassword, sendSmsCode } from '@/api/auth'
import {onBeforeUnmount, reactive, ref, onMounted} from "vue";
import { useUserStore } from '@/stores/user.js'

const lang = ref("zh");
const activeTab = ref("phone");
const countdown = ref(0)
let timer = null
const router = useRouter()
const submitting = ref(false)   // 提交中标记：用于禁用按钮、防重复点击
const userStore = useUserStore()


const form = reactive({
  phone: "",
  smsCode: "",
  account: "",
  password: "",
})

const tabs = [
  { key: 'phone', label: '手机号登录 / 注册' },
  { key: 'password', label: '账号密码登录' }
]

// 区号下拉
const showCountryMenu = ref(false)
const countrySelectRef = ref(null)
const selectedCountry = ref({ code: '+86', name: '中国大陆' })
const countries = [
  { code: '+86', name: '中国大陆' },
  { code: '+852', name: '中国香港' },
  { code: '+853', name: '中国澳门' },
  { code: '+886', name: '中国台湾' }
]
// 函数
function toggleLang() {
  lang.value = lang.value === 'zh' ? 'en' : 'zh'
}

async function sendCode() {
  const phone = form.phone
  if (!/^1[3-9]\d{9}$/.test(phone)) {
    alert('请输入正确的11位手机号')
    return
  }
  // TODO: 调用发送验证码接口
  try {
    // 发请求；接口返回的是剥壳后的 data，这里暂时不关心返回值
    await sendSmsCode({ phone, code: selectedCountry.value.code })
    // 发送成功才启动倒计时
    countdown.value = 60
    clearInterval(timer)
    timer = setInterval(() => {
      countdown.value--
      if (countdown.value <= 0) clearInterval(timer)
    }, 1000)
  } catch (e) {
    alert(e.message || '验证码发送失败')
  }
}

async function handleSubmit() {

  if (submitting.value) return
  //简单效验示例
  if (activeTab.value === 'phone') {
    if (!/^1[3-9]\d{9}$/.test(form.phone)) return alert('请输入正确的手机号')
    if (!/^\d{4,6}$/.test(form.smsCode)) return alert('请输入验证码')
    // TODO: 调用登录接口
    submitting.value = true
    console.log('手机号登录提交', { phone: form.phone, smsCode: form.smsCode })
    try {
      // 调用userStore里面的登录|存储方法
      await userStore.login('phone', {phone: form.phone, smsCode: form.smsCode})
      router.push({ name: 'home' })
    } catch (e) {
      alert(e.message || '登录失败')
    } finally {
      submitting.value = false
    }
  } else {
    if (!form.account || !form.password) return alert('请输入账号和密码')
    // TODO: 调用登录接口
    submitting.value = true
    console.log('用户账号密码登录', {account: form.account, password: form.password})
    try {
      await userStore.login('password', {account: form.account, password: form.password})
      router.push({ name: 'home' })
    } catch (e) {
      alert(e.message || '登录失败')
    } finally {
      submitting.value = false
    }
  }
}

/* 点击页面其他区域 → 关闭区号下拉 */
function closeCountryMenu(e) {
  if (countrySelectRef.value && !countrySelectRef.value.contains(e.target)) {
    showCountryMenu.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', closeCountryMenu)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', closeCountryMenu)
  clearInterval(timer)
})

</script>

<style scoped>
/* ========== 面板容器（右侧白底区域） ========== */
.top-bar {
  display: flex;
  justify-content: flex-end;   /* 靠右 */
  margin-bottom: 8px;          /* mb-2 */
}

.login-panel {
  position: relative;
  width: 100%;
  max-width: 420px;
  margin: 0 auto;
  padding: 48px 40px;
  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
  color: #1a1a1a;
}

/* ---------- 语言切换 ---------- */
.lang-switch {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  background: #f5f5f7;
  border-radius: 999px;
  font-size: 13px;
  color: #333;
  cursor: pointer;
  user-select: none;
  border: 1px solid transparent;              /* 透明边框占位 */
  transition: border-color .2s, box-shadow .2s, background .2s;
}
.lang-switch:hover { background: #ececef; }

/* ---------- 标题区 ---------- */
.panel-header { margin: 40px 0 28px; }
.title {
  margin: 0 0 10px;
  font-size: 26px;
  font-weight: 700;
  letter-spacing: 1px;
  color: #1a1a1a;
}
.subtitle {
  margin: 0;
  font-size: 14px;
  color: #8c8c92;
}

/* ---------- Tab 切换（分段控件） ---------- */
.tab-switch {
  display: flex;
  padding: 4px;
  background: #f5f5f7;
  border-radius: 10px;
  margin-bottom: 28px;
}
.tab-item {
  flex: 1;
  padding: 10px 0;
  border: none;
  background: transparent;
  border-radius: 8px;
  font-size: 14px;
  color: #8c8c92;
  cursor: pointer;
  transition: all .2s;
}
.tab-item.active {
  background: #fff;
  color: #1a1a1a;
  font-weight: 600;
  box-shadow: 0 1px 4px rgba(0,0,0,.06);
}

/* ---------- 表单项 ---------- */
.form-item { margin-bottom: 20px; }
.form-label {
  display: block;
  margin-bottom: 8px;
  font-size: 14px;
  color: #333;
}
.form-input {
  width: 100%;
  height: 44px;
  padding: 0 14px;
  border: 1px solid #e4e4e8;
  border-radius: 8px;
  font-size: 14px;
  color: #1a1a1a;
  outline: none;
  transition: border-color .2s, box-shadow .2s;
  box-sizing: border-box;
}
.form-input::placeholder { color: #b8b8be; }
.form-input:focus {
  border-color: #5b3df0;
  box-shadow: 0 0 0 3px rgba(91,61,240,.12);
}

/* 手机号行：区号 + 输入框 */
.phone-row { display: flex; gap: 10px; }
.country-select {
  position: relative;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 6px;
  height: 44px;
  padding: 0 12px;
  border: 1px solid #e4e4e8;
  border-radius: 8px;
  font-size: 14px;
  color: #333;
  cursor: pointer;
  user-select: none;
}
.country-menu {
  position: absolute;
  top: 50px;
  left: 0;
  z-index: 10;
  min-width: 160px;
  margin: 0;
  padding: 6px;
  list-style: none;
  background: #fff;
  border: 1px solid #eee;
  border-radius: 8px;
  box-shadow: 0 8px 24px rgba(0,0,0,.12);
}
.country-menu li {
  padding: 8px 12px;
  border-radius: 6px;
  font-size: 13px;
  cursor: pointer;
}
.country-menu li:hover { background: #f5f3ff; }
.country-menu li.selected { color: #5b3df0; font-weight: 600; }

/* 验证码行：输入框 + 发送按钮 */
.code-row { display: flex; gap: 10px; }
.send-code-btn {
  flex-shrink: 0;
  padding: 0 16px;
  border: none;
  border-radius: 8px;
  background: #f5f5f7;
  color: #555;
  font-size: 13px;
  cursor: pointer;
  transition: background .2s;
}
.send-code-btn:hover:not(:disabled) { background: #ececef; }
.send-code-btn:disabled { color: #b8b8be; cursor: not-allowed; }

/* ---------- 提交按钮 ---------- */
.submit-btn {
  width: 100%;
  height: 48px;
  margin-top: 10px;
  border: none;
  border-radius: 10px;
  background: #5b3df0;
  color: #fff;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: background .2s, transform .1s;
}
.submit-btn:hover { background: #4a2fd8; }
.submit-btn:active { transform: scale(.99); }

/* ---------- 底部协议 ---------- */
.agreement {
  margin-top: 24px;
  text-align: center;
  font-size: 12px;
  color: #9a9aa0;
}
.link { color: #5b3df0; text-decoration: none; }
.link:hover { text-decoration: underline; }

/* 下拉淡入动画 */
.fade-enter-active, .fade-leave-active { transition: opacity .15s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>

