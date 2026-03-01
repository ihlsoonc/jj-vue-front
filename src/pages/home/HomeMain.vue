<template>
  <q-layout view="hHh lpR fFf" class="full-height">
    <q-header elevated>
      <q-toolbar>
        <q-btn flat round dense icon="menu" @click="toggleDrawer" />
        <q-toolbar-title>
          JJ 시스템 로그인
          <span
            v-if="username && username.trim() !== ''"
            style="font-size: 14px; display: inline-block; margin-left: 8px"
          >
            - {{ username }}님
          </span>
        </q-toolbar-title>

        <q-btn-group spread>
          <q-btn flat round dense icon="home" @click="handleNavigate('home')" />

          <q-btn
            flat
            round
            dense
            label="로그인"
            v-if="!isLoggedIn"
            style="min-width: 80px; white-space: nowrap"
            @click="handleNavigate('login')"
          />

          <q-btn
            flat
            round
            dense
            label="로그아웃"
            icon="logout"
            style="min-width: 100px; white-space: nowrap"
            @click="handleNavigate('logout')"
            v-if="isLoggedIn"
          />
        </q-btn-group>
      </q-toolbar>
    </q-header>

    <q-banner></q-banner>

    <q-splitter v-model="splitterPosition" :limits="[15, 50]" vertical>
      <template #before>
        <div class="full-height-tree" v-show="showTreeMenu">
          <HomeTreeMenu :isLoggedIn="isLoggedIn" @link-action="handleNavigate" />
        </div>
      </template>

      <template #after>
        <q-page-container>
          <router-view @update-status="handleUpdateStatus" />
          <q-card-section v-if="message">
            <p class="text-sm" type="warning">{{ message }}</p>
          </q-card-section>
        </q-page-container>
      </template>
    </q-splitter>
  </q-layout>
</template>

<script setup>
import { ref, onMounted, onBeforeMount } from 'vue'
import { useRouter } from 'vue-router'
import { Dialog } from 'quasar'

// 프로젝트별 공통 함수
import HomeTreeMenu from './HomeTreeMenu.vue'
// import { APIs } from '../../components/user/userAPIs'

// 전체 공통 모듈
import '../../css/custom-common.scss'
import { customFetch } from '../../components/common/customFetch'
import { navigate } from '../../components/common/navigate'

import {
  clearSessionByContext,
  getSessionData,
  setSessionData,
  setSessionContext,
} from '../../components/common/sessionFunctions'

/** =========================
 * ✅ 디버그 유틸
 * ========================= */
const DBG = true
const dlog = (...args) => {
  if (DBG) console.log('[HOME][DBG]', ...args)
}
const derr = (...args) => {
  console.error('[HOME][ERR]', ...args)
}

const router = useRouter()
const splitterPosition = ref(18)
const sessionContext = 'home'

let localSessionData = {}

const message = ref('')
const isLoggedIn = ref(false)
const username = ref('')
const showTreeMenu = ref(true)

const OAUTH2_CLIENT_BASE_URL = 'http://localhost:9001'
const OAUTH2_REGISTRATION_ID = 'jinjin'

/** =========================
 * ✅ UI 핸들러
 * ========================= */
const toggleDrawer = () => {
  showTreeMenu.value = !showTreeMenu.value
  dlog('toggleDrawer -> showTreeMenu:', showTreeMenu.value)
}

const handleUpdateStatus = (status) => {
  dlog('handleUpdateStatus status:', status)
  isLoggedIn.value = !!status.isLoggedIn
  username.value = status.username || ''
}

const resetLoginStatus = () => {
  dlog('resetLoginStatus()')
  isLoggedIn.value = false
  username.value = ''
}

const setLoggedIn = (name) => {
  dlog('setLoggedIn(name):', name)
  isLoggedIn.value = true
  username.value = name || localSessionData.username || ''
}

/** =========================
 * ✅ 1. OAuth2 로그인 시작
 * ========================= */
const startOAuth2Login = () => {
  const redirectUri = window.location.origin

  const url =
    `${OAUTH2_CLIENT_BASE_URL}/oauth2/authorization/${encodeURIComponent(OAUTH2_REGISTRATION_ID)}` +
    `?redirect_uri=${encodeURIComponent(redirectUri)}`
  dlog('startOAuth2Login() redirectUri:', redirectUri)
  dlog('startOAuth2Login() moving to:', url)

  window.location.href = url
}

/** =========================
 * ✅ 2. 로그인 성공 후 BFF(9001)로부터 유저 정보 가져오기
 * ========================= */
const fetchUserInfoFromBFF = async () => {
  const url = `${OAUTH2_CLIENT_BASE_URL}/api/user/view-user`
  dlog('fetchUserInfoFromBFF() begin. url:', url)
  dlog('fetchUserInfoFromBFF() cookies enabled?:', navigator.cookieEnabled)

  try {
    const t0 = performance.now()

    const response = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      credentials: 'include',
    })

    const t1 = performance.now()
    dlog('fetchUserInfoFromBFF() response received in ms:', Math.round(t1 - t0))
    dlog('fetchUserInfoFromBFF() status:', response.status, response.statusText)

    // 응답 바디를 확인 (에러라도 읽어보자)
    const text = await response.text()
    dlog('fetchUserInfoFromBFF() raw body:', text)

    if (!response.ok) {
      dlog('fetchUserInfoFromBFF() not ok. returning false')
      return false
    }

    // text -> json 파싱
    let userData
    try {
      userData = JSON.parse(text)
    } catch (e) {
      derr('fetchUserInfoFromBFF() JSON parse failed:', e)
      return false
    }

    dlog('✅ BFF 로그인 확인 성공 userData:', userData)

    // 상태 업데이트
    isLoggedIn.value = true
    username.value = userData.name
    dlog('state updated -> isLoggedIn:', isLoggedIn.value, 'username:', username.value)

    // 로컬 스토리지 동기화
    localStorage.setItem(`${sessionContext}_username`, userData.name)
    localStorage.setItem(`${sessionContext}_userid`, userData.userid)
    dlog('localStorage synced')

    return true
  } catch (error) {
    derr('fetchUserInfoFromBFF() failed:', error)
    return false
  }
}

/** =========================
 * ✅ 네비게이션
 * ========================= */
const handleNavigate = async (action) => {
  dlog('handleNavigate(action):', action)
  message.value = ''

  if (action === 'login') {
    dlog('action=login -> startOAuth2Login')
    startOAuth2Login()
    return
  }

  if (action === 'logout') {
    dlog('action=logout -> handleLogout')
    await handleLogout()
    return
  }

  dlog('action=route -> navigate() 호출', action)
  navigate(router, sessionContext, action)
}

const handleLogout = async () => {
  dlog('handleLogout() begin')

  try {
    // 1) BFF 로그아웃 호출
    const url = `${OAUTH2_CLIENT_BASE_URL}/logout`
    dlog('calling BFF logout:', url)

    await customFetch(url, {
      method: 'POST',
      credentials: 'include',
    })
  } catch (error) {
    derr('logout error:', error)
  }

  // 2) 로컬 먼저 정리
  clearSessionByContext(sessionContext)
  resetLoginStatus()

  Dialog.create({
    title: '알림',
    message: '로그아웃 되었습니다.',
    ok: { label: '확인', color: 'primary' },
    persistent: true,
  })

  navigate(router, sessionContext, 'home')
}

/** =========================
 * ✅ 레거시 로그인 체크
 * ========================= */
// const handleCheckLoginStatus = async () => {
//   dlog('handleCheckLoginStatus() begin')
//   try {
//     await customFetch(APIs.CHECK_LOGIN_STATUS, {
//       method: 'POST',
//       body: JSON.stringify({ userid: localSessionData.userid }),
//     })
//     dlog('handleCheckLoginStatus() ok')
//     return true
//   } catch (e) {
//     dlog('handleCheckLoginStatus() failed', e)
//     return false
//   }
// }

onBeforeMount(() => {
  dlog('onBeforeMount() sessionContext set:', sessionContext)
  setSessionContext(sessionContext)
})

/** =========================
 * ✅ 3. 페이지 로드 시 로그인 상태 복구 (+ query 처리)
 * ========================= */
onMounted(async () => {
  dlog('onMounted() start')
  dlog('location.href:', window.location.href)
  dlog('location.origin:', window.location.origin)
  dlog('document.cookie (if any):', document.cookie)

  // =========================
  // ✅ [추가] 0) redirect query 처리
  // =========================
  const params = new URLSearchParams(window.location.search)

  const qName = params.get('name')
  const qRoles = params.get('roles')

  if (qName) {
    dlog('🔵 query login detected:', { qName, qRoles })

    // 상태 세팅
    setLoggedIn(qName)

    // (선택) roles 저장
    if (qRoles) {
      sessionStorage.setItem('roles', qRoles)
    }

    // (선택) session에도 저장 확인
    setSessionData(sessionContext, {
      username: qName,
      roles: qRoles,
    })

    // ✅ URL 정리 (query 제거)
    window.history.replaceState({}, document.title, window.location.pathname)

    dlog('🔵 query login applied, skip further checks')
    return // 👉 여기서 종료 (중요)
  }

  // =========================
  // 기존 로직 시작
  // =========================

  // 1) 우선 BFF 세션 확인
  dlog('Step1: check BFF session via /api/user')
  const isBffLoggedIn = await fetchUserInfoFromBFF()
  dlog('Step1 result isBffLoggedIn:', isBffLoggedIn)

  if (!isBffLoggedIn) {
    // 2) BFF 세션 없으면 레거시 로컬 스토리지 체크
    localSessionData = getSessionData(sessionContext, ['username', 'userid'])
    dlog('localSessionData:', localSessionData)

    if (localSessionData?.username) {
      // dlog('username exists -> checking backend login status')
      // const ok = await handleCheckLoginStatus()
      // dlog('login check result:', ok)
      // if (ok) {
      //   setLoggedIn(localSessionData.username)
      // } else {
      //   dlog('login check failed -> clear session')
      //   clearSessionByContext(sessionContext)
      //   resetLoginStatus()
      // }
    } else {
      dlog('no local username -> resetLoginStatus')
      resetLoginStatus()
    }
  }

  dlog('onMounted() end. isLoggedIn:', isLoggedIn.value, 'username:', username.value)
})

/** =========================
 * ✅ 3. 페이지 로드 시 로그인 상태 복구
 * ========================= */
</script>

<style scoped>
.full-height {
  height: 100%;
  width: 100%;
}
.full-height-tree {
  height: 100%;
  overflow: auto;
}
</style>
