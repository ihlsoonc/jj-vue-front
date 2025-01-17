<template>
  <q-layout view="hHh lpR fFf" class="full-height">
    <q-header elevated>
      <q-toolbar>
        <!-- 햄버거 버튼: 사이드 메뉴 토글 -->
        <q-btn flat round dense icon="menu" @click="toggleDrawer" />
        <q-toolbar-title>
          선수관리 시스템 홈
          <!-- 로그인된 경우 사용자 이름 표시 -->
          <span
            v-if="username && username.trim() !== ''"
            style="font-size: 14px; display: inline-block; margin-left: 8px"
            >- {{ username }}님</span
          >
        </q-toolbar-title>
        <q-btn-group spread>
          <!-- 홈 버튼 -->
          <q-btn flat round dense icon="home" @click="handleNavigate('home')" />
          <!-- 로그인 버튼 (로그인 상태가 아닌 경우에만 표시) -->
          <q-btn
            flat
            round
            dense
            label="로그인"
            v-if="!isLoggedIn"
            style="min-width: 80px; white-space: nowrap"
            @click="handleNavigate('login')"
          />
          <!-- 로그아웃 버튼 (로그인 상태인 경우에만 표시) -->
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
    <!-- tree Meunu상단이 가려져서 q-banner 추가함. 원인 파악 중 -->
    <q-banner></q-banner>
    <!-- 화면을 세로로 분할 -->
    <q-splitter v-model="splitterPosition" :limits="[15, 50]" vertical>
      <!-- 트리메뉴 컴포넌트 -->
      <template #before>
        <div class="full-height-tree" v-show="showTreeMenu">
          <TreeMenu
            :isLoggedIn="isLoggedIn"
            @link-action="handleNavigate"
            @menu-action="handleGotoProject"
          />
        </div>
      </template>
      <template #after>
        <!-- 메인 화면 콘텐츠 -->
        <q-page-container>
          <!-- 메뉴에서 선택한 뷰를 표시 -->
          <router-view @update-status="handleUpdateStatus" />
          <q-card-section v-if="message">
            <q-banner type="warning">{{ message }}</q-banner>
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
import TreeMenu from './TreeMenu.vue' // 사이드 메뉴 컴포넌트
import { navigate } from '../utils/navigate' // 페이지 이동 유틸리티 함수
import { APIs } from '../utils/APIs'
import {
  clearSessionByContext, //세션 데이터를 삭제
  fetchSessionData, //세션Context별로 세션 데이터를 로컬 스토리지에서 가져오는 함수
  saveSessionContext, //세션 컨텍스트를 로컬 스토리지에 저장
} from '../utils/sessionFunctions' // 세션 설정 유틸리티 함수
import { messageCommon } from '../utils/messageCommon'

// 초기 수직 분할 위치 (%)
const splitterPosition = ref(18) // 초기 수직 분할 위치 (%)

//vue-router 사용
const router = useRouter()

// sessionContext: 경로 및 로컬 스토리지 접두사에 사용
const sessionContext = 'kpc'

// 로컬 세션 데이터 (토큰, 사용자 정보, 최근 선택 사항 등 저장\)
let localSessionData = ''

// 상태 관리 - 메뉴 버튼 활성화 등
const message = ref('')
const isLoggedIn = ref(false) // 로그인 상태 여부
const username = ref('') //로그인 사용자 이름
const showTreeMenu = ref(true) // 사이드 메뉴 열림 및 닫힘 flag

// 사이드 메뉴를 토글
const toggleDrawer = () => {
  showTreeMenu.value = !showTreeMenu.value
}

// router-view에서 상태가 변경되었을때 업데이트 함수 (e.g. 로그인 실행 등)
const handleUpdateStatus = (status) => {
  isLoggedIn.value = status.isLoggedIn // 로그인 상태 업데이트
  username.value = status.username //Tool바에 로그인 사용자 이름 업데이트
}

// 로그인 상태 초기화 (로그아웃 상태)
const resetLoginStatus = () => {
  isLoggedIn.value = false
  username.value = ''
}

// 로그인 상태로 설정
const setLoggedIn = () => {
  isLoggedIn.value = true
  username.value = localSessionData.username
}

//logout클릭시에는 logout수행하고(세션 데이터 삭제 등) 나머지는 이동
const handleNavigate = async (action) => {
  if (action === 'logout') {
    await handleLogout()
  } else {
    navigate(router, sessionContext, action)
  }
}

const handleGotoProject = async (action) => {
  localSessionData = fetchSessionData(sessionContext, ['authToken', 'username', 'refresh'])
  const authToken = localSessionData.authToken
  const refresh = localSessionData.refresh
  const baseUrl = getBaseUrl(action)

  if (!authToken) {
    console.log('Access 토큰 정보가 없습니다. 다시 로그인하세요.')
  }
  if (!refresh) {
    console.log('Refresh 토큰 정보가 없습니다. 다시 로그인하세요.')
  }

  try {
    // const url = `${baseUrl}/?authToken=${encodeURIComponent(authToken)}&refresh=${encodeURIComponent(refresh)}`
    // console.log('----- home url to go :', url)
    window.location.href = baseUrl
  } catch (error) {
    console.error('Error generating URL:', error.message)
  }
}

// action에 따라 baseUrl 설정
const getBaseUrl = (action) => {
  //localhost:9000/kpchome/index.html#/
  switch (action) {
    case 'playerMenu':
      return 'http://localhost:9001/kpcplayer/'
    case 'trainingMenu':
      return 'http://localhost:9001/kpctraining/'
    case 'operationMenu':
      return 'http://localhost:9001/kpcoperation/'
    default:
      throw new Error(`Unknown menu action for baseUrl: ${action}`)
  }
}

// 로그아웃 처리 함수
const handleLogout = async () => {
  try {
    const response = await fetch(APIs.LOGOUT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded', // 요청 데이터 형식 지정
      },
      body: new URLSearchParams({
        username: '', // Spring Security용 사용자 이름 (로그아웃에서는 null로 전달)
        password: '', // Spring Security용 비밀번호 (로그아웃에서는 null로 전달)
      }).toString(), // `qs.stringify`와 유사한 작업 수행
      credentials: 'include', // 쿠키와 함께 요청 전송
    })

    if (!response.ok) {
      // HTTP 상태 코드가 200-299가 아니면 에러 처리 : 세션 정보를 삭제하고 login으로 이동한다.
      const errorResponse = await response.json()
      console.error('logout error:', errorResponse)
      clearSessionByContext(sessionContext)
      resetLoginStatus()
      handleNavigate('login')
      return
    }
  } catch (error) {
    handleError(error) // 에러 처리 함수 호출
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

// 오류 메시지 출력
const handleError = (error) => {
  if (error.message === 'Failed to fetch') {
    message.value = messageCommon.ERR_NETWORK
  } else {
    message.value = messageCommon.ERR_ETC
    console.error('An error occurred:', error.message)
  }
}

//이후 사용할 sessionContext를 저장한다.
onBeforeMount(() => {
  saveSessionContext(sessionContext)
})

//sessionContext에 해당되는 세션데이터가 있는 경우 메뉴를 로그인 상태로 활성화, 세션 데이터가 없으면 홈화면 그대로.
onMounted(() => {
  localSessionData = fetchSessionData(sessionContext, ['authToken', 'telno', 'username', 'refresh'])
  if (localSessionData.authToken) {
    setLoggedIn()
  } else {
    resetLoginStatus()
  }
  handleNavigate('home')
})
</script>
.full-height { height: 100%; width: 100%; } .full-height-tree { height: 100%; overflow: auto; } /*
트리 메뉴가 길 경우 스크롤 허용 */
<style scoped></style>
