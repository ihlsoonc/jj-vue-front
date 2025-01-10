<template>
  <q-layout view="hHh lpR fFf">
    <!-- 네비게이션 바 컴포넌트 -->
    <NavBarAdmin
      :isLoggedIn="isLoggedIn"
      :hasSelectedMatch="hasSelectedMatch"
      :username="username"
      @link-action="handleNavigate"
    />

    <!-- 페이지 컨테이너 -->
    <q-page-container>
      <!-- router-view 표시 -->
      <router-view @update-status="handleUpdateStatus" />
    </q-page-container>
    <q-card-section v-if="message">
      <q-banner type="warning">{{ message }}</q-banner>
    </q-card-section>
  </q-layout>
</template>

<script setup>
import { ref, onMounted, onBeforeMount } from 'vue'
import { useRouter } from 'vue-router'
import { Dialog } from 'quasar'
import qs from 'qs'
import axios from 'axios' //로그아웃에서는 토큰 유효성 검사 및 재발급이 필요없으므로 axiosInterceptor를 사용하지 않음
import NavBarAdmin from './NavBarAdmin.vue' // 네비게이션 바 컴포넌트
import { navigate } from '../utils/navigate' // 페이지 이동 유틸리티 함수
import { APIs } from '../utils/APIs'
import {
  clearSessionByContext,
  fetchSessionData, //세션Context별로 저장된 local Storage data get
  saveSessionContext, //세션Context별로 local Storage에 data save
} from '../utils/sessionFunctions' // 세션 설정 유틸리티 함수
import { messageCommon } from '../utils/messageCommon'

// Quasar와 Vue Router 사용
const router = useRouter()

// sessionContext : navigation path & localStorate prefix
const sessionContext = 'kpcnrm'

// 상태 관리 - 메뉴 버튼 활성화 관리 용
const message = ref('')
const isLoggedIn = ref(false) // 로그인 상태 여부
const hasSelectedMatch = ref(false) // 경기 선택 여부
const username = ref('')

// 로컬 세션 데이터 (Access Token, 사용자 이름, 전화번호, role, 세션에서 선택한 경기장, 경기번호를 저장)
let localSessionData = ''

// router-view에서 상태가 변경되었을때 업데이트 함수 (e.g. 로그인 실행, 경기 선택 등)
const handleUpdateStatus = (status) => {
  isLoggedIn.value = status.isLoggedIn // 로그인 상태 업데이트
  hasSelectedMatch.value = status.hasSelectedMatch // 경기 선택 상태 업데이트
  username.value = status.username //Tool바에 로그인 사용자 이름 업데이트
}

// 로그인 상태 초기화 (로그아웃 상태)
const resetLoginStatus = () => {
  isLoggedIn.value = false
  hasSelectedMatch.value = false
  username.value = ''
}

// 로그인 상태로 설정
const setLoggedIn = () => {
  isLoggedIn.value = true
  hasSelectedMatch.value = false
  username.value = localSessionData.username
}

// 로그아웃 처리 함수
const handleLogout = async () => {
  try {
    const response = await axios.post(
      APIs.LOGOUT,
      qs.stringify({
        username: '', // Spring Security용 사용자 이름 (전화번호, logout에서는 null로 전달)
        password: '', // Spring Security용 비밀번호 (logout에서는 null로 전달)
      }),
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded', // 요청 데이터 형식 지정
        },
        withCredentials: true, // 쿠키와 함께 요청 전송
      },
    )
    console.log('logout response :', response.data)
  } catch (error) {
    handleError(error)
  }
  clearSessionByContext(sessionContext)
  resetLoginStatus()
  Dialog.create({
    title: '알림',
    message: '로그아웃 되었습니다.',
    ok: {
      label: '확인',
      color: 'primary',
    },
    persistent: true,
  })
  handleNavigate('home')
}

const handleNavigate = async (action) => {
  if (action === 'logout') {
    await handleLogout()
  } else {
    navigate(router, sessionContext, action)
  }
}

const handleError = (error) => {
  if (error.response) {
    message.value = error.response.data.message
  } else if (error.request) {
    message.value = messageCommon.ERR_NETWORK
  } else {
    message.value = messageCommon.ERR_ETC
  }
}

onBeforeMount(() => {
  saveSessionContext(sessionContext)
})

onMounted(() => {
  localSessionData = fetchSessionData(sessionContext, ['authToken', 'telno', 'username', 'venueCd'])

  if (localSessionData.authToken) {
    setLoggedIn()
  } else {
    resetLoginStatus()
  }
  handleNavigate('home')
})
</script>

<style scoped>
.q-toolbar-title {
  flex-grow: 1; /* 툴바 제목의 공간 확장 */
}
</style>
