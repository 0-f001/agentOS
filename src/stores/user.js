import {defineStore} from "pinia";
import {computed, ref} from "vue";
import {loginByPassword, loginByPhone} from "@/api/auth.js";


export const useUserStore = defineStore('user', () => {
    // 状态：从 localStorage 初始化 → 刷新页面后登录态不丢
    const token = ref(localStorage.getItem('token') || '')
    const userInfo = ref(null)

    // 计算属性：是否已登录（组件里可以直接 v-if="userStore.isLoggedIn"）
    const isLoggedIn = computed(() => !!token.value)

    // 登录 action：统一在这里调接口、存状态，页面只调这一个函数
    async function login(mode, payload) {
        const fn = mode === 'phone' ? loginByPhone : loginByPassword
        const data = await fn(payload)   // data 是剥壳后的 { token, userInfo }

        token.value = data.token
        userInfo.value = data.userInfo ?? null
        localStorage.setItem('token', data.token)   // 同步到 localStorage，让 request 拦截器能读到
    }

    // 登出 action：清状态 + 清本地存储
    function logout() {
        token.value = ''
        userInfo.value = null
        localStorage.removeItem('token')
    }

    return {token, userInfo, isLoggedIn, login, logout}
})