<template>
  <!-- 로그인 카드 컴포넌트 -->
  <q-page class="page-wrap">
    <div class="page-title-box">
      <h2 class="page-title">로그인</h2>
    </div>
    <!-- 입력 폼 섹션 -->
    <q-card flat square>
      <q-card-section class="q-pa-none">
        <q-form>
          <!-- 전화번호 입력 필드 -->
          <q-input
            v-model="userData.query"
            label="전화번호"
            hint="전화번호 11자리"
            filled
            type="tel"
            maxlength="11"
            minlength="11"
            @update:model-value="revalidateUser"
          />
          <!-- 암호 입력 필드 -->
          <q-input
            v-model="userData.password"
            label="암호"
            type="password"
            hint="비밀번호를 입력하세요"
            filled
            @update:model-value="revalidateUser"
          />
        </q-form>
      </q-card-section>

      <!-- 로그인 버튼 -->
      <q-btn
        @click="handleLoginSubmit"
        type="submit"
        label="로그인"
        class="custom-btn"
      />&nbsp;&nbsp;

      <!-- 메시지 표시 섹션 -->
      <q-card-section v-if="message">
        <q-banner type="warning">{{ message }}</q-banner>
      </q-card-section>

      <!-- 추가 액션 버튼 섹션 -->
      <q-card-actions align="around">
        <!-- 비밀번호 찾기 버튼 -->
        <q-btn
          label="비밀번호 찾기"
          @click="handleNavigate('changePassword', 1)"
          flat
          color="standard"
        />
        <!-- 비밀번호 변경 버튼 -->
        <q-btn
          label="비밀번호 변경"
          class="custom-btn bd-blue"
          @click="handleNavigate('changePassword', 2)"
          flat
        />
        <!-- 회원가입 버튼 -->
        <q-btn
          v-if="!isRootUser"
          class="custom-btn bd-blue"
          label="회원가입"
          @click="handleNavigate('registerUser')"
          flat
        />
      </q-card-actions>
    </q-card>
  </q-page>
</template>

<script setup>
import { ref, onMounted, defineEmits } from 'vue'
import { useRouter } from 'vue-router'

// kpc 프로젝트 공통 모듈
import { APIs } from '../../components/kpcaus/APIs'

// 공통 모듈
import { customFetch } from '../../components/common/customFetch'
import { customFetchErrorHandler } from '../../components/common/customFetchErrorHandler'
import {
  getSessionContext,
  getSessionData,
  setSessionData,
  clearSessionByContext,
} from '../../components/common/sessionFunctions'
import { navigate } from '../../components/common/navigate'

const router = useRouter()
const emit = defineEmits(['update-status'])

// 세션 관련 변수 선언
let sessionContext = ''
let localSessionData = ''

// 입력 및 상태 관련 변수
// const requiredRole = 'admin' //현재 role이 admin인 경우에만 로그인 후 각종 메뉴 사용하도록...
const userData = ref({ query: '', password: '' })
const isRootUser = ref(false)
const message = ref('')

// 버튼 액션 핸들러
const handleNavigate = (action, tab) => {
  navigate(router, sessionContext, action, { tab })
}

// 로그인 요청, , 권한이 있는 경우 header에서 토큰 추출하여 local에 저장
const handleLoginSubmit = async () => {
  if (!validateInput()) {
    return
  }
  try {
    const response = await customFetch(APIs.LOGIN, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded', // login, register는 urlencoded로 보냄
      },
      body: new URLSearchParams({
        // URLSearchParams로 데이터를 urlencoded 형식으로 변환
        username: userData.value.query, // spring security용 사용자 이름 (현재 사용자 전화번호)
        password: userData.value.password, // spring security용 비밀번호
      }),
    })

    // 응답 데이터 처리
    const responseData = await response.json() // 응답 데이터 처리
    const roleInDB = responseData.role
    console.log('현재 사용자의 권한은 :' + roleInDB + '입니다.')
    /////////////////////////////////////////////////////////////////////////////////////
    // 현재 요구되는 role(requiredRole)과 사용자 DB의 role과 비교하여 필요한 경우 권한 체크 로직을 추가
    ///////////////////////////////////////////////////////////////////////////////////
    message.value = `${responseData.username}님은 로그인 상태입니다.`

    // 응답에서 토큰 추출, 추출시에는 소문자로 추출함
    const newAccess = response.headers.get('authorization')?.replace('Bearer ', '')
    if (newAccess) {
      setSessionData(sessionContext, {
        authToken: newAccess,
        telno: responseData.telno,
        role: responseData.role,
        username: responseData.username,
        refresh: responseData.refresh,
        userid: responseData.userid,
      })
      emitLoggedIn()
      message.value = '로그인에 성공했습니다.'
    } else {
      message.value = '오류가 발생하였습니다. 관리자에게 문의하세요.(토큰 발급 오류)'
      clearSessionByContext(sessionContext)
      emitLoggedOut()
      return
    }
  } catch (error) {
    customFetchErrorHandler(error, message)
    clearSessionByContext(sessionContext)
    emitLoggedOut()
    return
  }
}

// 입력 값 유효성 검사
const validateInput = () => {
  if (!userData.value.query) {
    alert('전화번호를 입력해 주세요.')
    return false
  }
  if (!userData.value.query.trim()) {
    alert('전화번호를 입력해 주세요.')
    return false
  }
  if (!userData.value.password.trim()) {
    alert('비밀번호를 입력해 주세요.')
    return false
  }
  return true
}

// 세션 상태 초기화
const emitLoggedOut = () => {
  emit('update-status', {
    isLoggedIn: false,
    username: ' ',
  })
}

// 로그인 된 상태
const emitLoggedIn = () => {
  emit('update-status', {
    isLoggedIn: true,
    username: localSessionData.username,
  })
}

// 입력 변경 감지
const revalidateUser = () => {
  // 세션 데이터와 비교가 필요하면 여기에서 처리
}

//세션 데이터를 읽고 로그인 상태를 판단.
onMounted(async () => {
  sessionContext = getSessionContext()
  localSessionData = getSessionData(sessionContext, ['authToken', 'telno', 'username'])
  if (localSessionData.telno) {
    userData.value.query = localSessionData.telno
    userData.value.password = ''
    if (localSessionData.authToken) {
      message.value = `${localSessionData.username}님은 로그인 되어 있습니다.`
    } else {
      userData.value.query = localSessionData.telno
      userData.value.password = '...'
      message.value = `로그인 해주세요.`
    }
  } else {
    message.value = '로그인해 주세요.'
  }
  isRootUser.value = false //모든 사용자 그룹이 회원가입 가능하도록
  // isRootUser.value = sessionContext === "admin"; // admin은 회원가입 메뉴 diable하고자 할 때
})
</script>

<style scoped>
.q-toolbar-title {
  flex-grow: 1;
}
</style>
