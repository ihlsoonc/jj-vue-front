<template>
  <q-layout view="hHh lpR fFf" class="full-height">
    <q-header elevated>
      <q-toolbar>
        <!-- 햄버거 버튼: 사이드 메뉴 토글 -->
        <q-btn flat round dense icon="menu" @click="toggleDrawer" />
        <q-toolbar-title>
          KPC 시스템 로그인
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
          <KpcausTreeMenu :isLoggedIn="isLoggedIn" @link-action="handleNavigate" />
        </div>
      </template>
      <template #after>
        <!-- 메인 화면 콘텐츠 -->
        <q-page-container>
          <!-- 메뉴에서 선택한 뷰를 표시 -->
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
import KpcausTreeMenu from './KpcausTreeMenu.vue' // 사이드 메뉴 컴포넌트
import { APIs } from '../../components/kpcaus/kpcausAPIs'

// 전체 공통 모듈
import '../../css/custom-common.scss'
import { customFetch } from '../../components/common/customFetch'
import { customFetchErrorHandler } from '../../components/common/customFetchErrorHandler'
import { navigate } from '../../components/common/navigate' // 페이지 이동 유틸리티 함수
// import { addRouteAndNavigate } from '../../components/common/addRouteAndNavigate' // 페이지 이동 유틸리티 함수

import {
  clearSessionByContext, //세션 데이터를 삭제
  getSessionData, //세션Context별로 세션 데이터를 로컬 스토리지에서 가져오는 함수
  setSessionContext, //세션 컨텍스트를 로컬 스토리지에 저장
} from '../../components/common/sessionFunctions' // 세션 설정 유틸리티 함수

//vue-router 사용
const router = useRouter()

// 초기 수직 분할 위치 (%)
const splitterPosition = ref(18) // 초기 수직 분할 위치 (%)

// 다른 서버 시스템 업무로 이동하는 click action명의 prefix(eg. 로그인 서버로 이동)
const gotoProjectNodeidPrefix = 'project-' // parentRouteName가 아닌 프로젝트 이동 ID 목록

// sessionContext: 경로 및 로컬 스토리지 접두사에 사용(현재는 routes경로에는 사용되고 있지 않음.)
const sessionContext = 'kpc'

// 로컬 세션 데이터 (토큰, 사용자 정보, 최근 선택 사항 등 저장\)
let localSessionData = ''

let userUUID = ''

// 상태 관리 - 메뉴 버튼 활성화 등
const message = ref('')
const isLoggedIn = ref(false) // 로그인 상태 여부
const username = ref('') //로그인 사용자 이름
const showTreeMenu = ref(true) // 사이드 메뉴 열림 및 닫힘 flag

// 사이드 메뉴 토글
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

const handleNavigate = async (action) => {
  if (action === 'logout') {
    await handleLogout()
  } else if (action.startsWith(gotoProjectNodeidPrefix)) {
    await handleGotoProject(action)
  } else {
    message.value = ''
    navigate(router, sessionContext, action)
    // addRouteAndNavigate(router, 'kpcaus', action)
  }
}

// 서버에 토큰 정보 저장하기
const getToken = async (userid) => {
  try {
    const response = await customFetch(APIs.INSERT_ACCESS, {
      method: 'POST',
      body: JSON.stringify({
        userid: userid,
      }),
    })
    const responseData = await response.json()

    userUUID = responseData.user_uuid
    console.log('response data ', responseData)
    return true
  } catch (error) {
    customFetchErrorHandler(error, message)
    return false
  }
}

// 프로젝트 이동 전 토큰 정보를 서버에 저장
const handleGotoProject = async (action) => {
  localSessionData = getSessionData(sessionContext, [
    'authToken',
    'telno',
    'username',
    'refresh',
    'userid',
  ])
  if (localSessionData.userid != null) {
    if (await getToken(localSessionData.userid)) {
      // gettoken() 수행 성공 처리
      const baseUrl = getBaseUrl(action)
      const urlWithQuery = `${baseUrl}?id=${encodeURIComponent(userUUID)}` // 사용자 ID를 쿼리 스트링으로 추가한 URL 생성
      try {
        console.log(urlWithQuery)
        window.location.href = urlWithQuery
      } catch (error) {
        message.value = '화면이동에 오류가 발생하였습니다.'
        console.error('Error generating URL:', error.message)
      }
    } else {
      // gettoken() 수행 실패 처리
      alert('현재 화면이동을 할 수 없습니다. 토큰 획득에 오류가 발행했습니다. 다시 시도해 주세요.')
    }
  } else {
    console.log(
      '-------------- userid before insert-access 화면이동을 할 수 없습니다. userid :',
      localSessionData.userid,
    )
    alert('현재 화면이동을 할 수 없습니다. 관리자에 문의하세요.')
  }
}

// action에 따라 baseUrl 설정
const getBaseUrl = (action) => {
  // alert(process.env.KPC_SPI_FRONT_URL)
  switch (action) {
    case 'project-kpcmain':
      return 'http://localhost:3000/kpcmain'
    default:
      throw new Error(`Unknown menu action for baseUrl: ${action}`)
  }
}

// 로그아웃 처리 함수
const handleLogout = async () => {
  try {
    await customFetch(APIs.LOGOUT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded', // 요청 데이터 형식 지정
      },
      body: new URLSearchParams({
        username: '', // Spring Security용 사용자 이름 (로그아웃에서는 null로 전달)
        password: '', // Spring Security용 비밀번호 (로그아웃에서는 null로 전달)
      }).toString(), // `qs.stringify`와 유사한 작업 수행
    })
  } catch (error) {
    console.error('logout error:', error) //refresh가 만료된 경우 error가 발생한다. (401) 혼돈을 줄 수 있어 오류메시지는 표시하지 않는다.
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

// 로그인 상태 서버에 확인 : 업무시스템에서 로그아웃한 경우 체크
const handleCheckLoginStatus = async () => {
  try {
    await customFetch(APIs.CHECK_LOGIN_STATUS, {
      method: 'POST',
      body: JSON.stringify({
        userid: localSessionData.userid,
      }),
    })
    return true
  } catch {
    return false
  }
}

//이후 사용할 sessionContext를 저장.
onBeforeMount(() => {
  setSessionContext(sessionContext)
})

//sessionContext에 해당되는 세션데이터가 있는 경우 메뉴를 로그인 상태로 활성화, 세션 데이터가 없으면 홈화면 그대로.
onMounted(async () => {
  console.log('kpcmain mounted')
  localSessionData = getSessionData(sessionContext, [
    'authToken',
    'telno',
    'username',
    'refresh',
    'userid',
  ])
  // 토큰이 있는 경우 local session authToken이 valid한지 재확인...  (타 업무에서 로그아웃을 한 경우 등)
  if (localSessionData.authToken) {
    if (await handleCheckLoginStatus()) {
      setLoggedIn() //로그인 상태로
    } else {
      //토큰은 있으나 유효하지 않은 상태(
      clearSessionByContext(sessionContext) // 세션 정보 삭제
      resetLoginStatus() // 로그아웃 상태로
    }
  } else {
    resetLoginStatus() // 로그아웃 상태로
  }
  handleNavigate('home')
})
</script>
.full-height { height: 100%; width: 100%; } .full-height-tree { height: 100%; overflow: auto; } /*
트리 메뉴가 길 경우 스크롤 허용 */
<style scoped></style>
