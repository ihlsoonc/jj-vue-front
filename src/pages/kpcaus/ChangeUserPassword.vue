<template>
  <q-page class="page-wrap">
    <div class="page-title-box">
      <h2 class="page-title">비밀번호 재설정 및 변경</h2>
    </div>
    <!-- 탭 선택 -->
    <q-tabs v-model="activeTab" class="text-teal" align="justify" dense>
      <q-tab class="page-title" name="resetPassword" label="비밀번호 재설정" />
      <q-tab class="page-title" name="changePassword" label="비밀번호 변경" />
    </q-tabs>

    <!-- 탭 패널 -->
    <q-tab-panels v-model="activeTab" animated>
      <!-- 비밀번호 재설정 탭 -->
      <q-tab-panel name="resetPassword">
        <q-card-section>
          <h5>비밀번호 재설정</h5>
          <q-input v-model="userData.telno" label="전화번호" readonly class="custom-input" />
          <q-btn @click="handleTelnoCheck" label="인증번호 발송" class="custom-btn bd-blue" />
          <!-- 인증번호 입력 -->
          <div v-if="codeInputMode" class="q-mt-md">
            <q-input
              v-model="userData.authNumber"
              label="인증번호"
              mask="######"
              class="custom-input size-xl"
              @update:model-value="checkAuthNumber"
            />
            <q-btn @click="handleTelnoCheck" label="재발송" class="custom-btn bd-blue" />
          </div>
        </q-card-section>
      </q-tab-panel>

      <!-- 비밀번호 변경 탭 -->
      <q-tab-panel name="changePassword">
        <q-card-section>
          <h5>비밀번호 변경</h5>
          <q-input v-model="id" label="전화번호" readonly outlined />
          <q-input
            v-model="currentPassword"
            label="현재 비밀번호"
            type="password"
            class="custom-input"
            :readonly="isValidUser"
          />
          <q-btn @click="handleValidateUser" label="확인" class="custom-btn bd-blue" />
        </q-card-section>
      </q-tab-panel>
    </q-tab-panels>

    <!-- 비밀번호 변경 입력 -->
    <q-card>
      <div v-if="isValidUser || isValidTelno">
        <!-- 숨겨진 필드로 newPassword에 자동 완성이 안되도록 유도 -->
        <input type="password" name="fakepassword" style="display: none" />
        <q-input
          v-model="newPassword"
          label="새 비밀번호 입력"
          type="password"
          class="custom-input"
        />
        <q-input
          v-model="confirmPassword"
          label="새 비밀번호 확인"
          type="password"
          class="custom-input"
        />
        <q-btn @click="changePassword" label="변경" class="custom-btn bd-blue" />&nbsp;&nbsp;
        <q-btn @click="cancelChange" label="작업 취소" class="custom-btn bd-blue" />
      </div>
      <q-banner v-if="message">
        {{ message }}
      </q-banner>
    </q-card>
  </q-page>
</template>
<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'

//kpcaus 공통 모듈
import { APIs } from '../../components/kpcaus/APIs'

//공통 모듈
import { customFetch } from '../../components/common/customFetch'
import { customFetchErrorHandler } from '../../components/common/customFetchErrorHandler'
import { getSessionContext, getSessionData } from '../../components/common/sessionFunctions'

const route = useRoute()

//세션 관련 변수
const sessionContext = getSessionContext()
const localSessionData = getSessionData(sessionContext, ['telno'])

// 입력 및 상태 관련 변수
const activeTab = ref('')
const id = ref('')
const currentPassword = ref('')
const newPassword = ref('')
const confirmPassword = ref('')
const isValidTelno = ref(false) //전화번호 유효상태
const isValidUser = ref(false) //사용자 유효 상태(비밀번호 검증완료)
const codeInputMode = ref(false) //코드 입력모드 (인증코드가 전송된 후)
const userData = ref({ telno: '', authNumber: '' })
const message = ref('')

// 전화번호 인증 요청
const handleTelnoCheck = async () => {
  userData.value.authNumber = ''
  if (!userData.value.telno) {
    alert('전화번호를 입력해 주세요.')
    return false
  }
  const telnoPattern = /^\d{11}$/
  if (!telnoPattern.test(userData.value.telno)) {
    alert('전화번호는 11자리 숫자여야 합니다.')
    return false
  }
  try {
    const response = await customFetch(APIs.SEND_ONE_SMS, {
      method: 'POST',
      body: JSON.stringify(userData.value),
    })
    const responseData = await response.json()
    message.value = await responseData.message // 서버 응답 메시지 설정
    codeInputMode.value = true
  } catch (error) {
    customFetchErrorHandler(error, message)
    codeInputMode.value = false
  }
}

// 인증번호 비교
const checkAuthNumber = async () => {
  try {
    const response = await customFetch(APIs.VERIFY_CODE, {
      method: 'POST',
      body: JSON.stringify(userData.value), // JSON으로 직렬화
    })
    await response.json()
    message.value = '새로운 비밀번호를 입력해 주세요'
    isValidTelno.value = true
    codeInputMode.value = false
    userData.value.authNumber = ''
  } catch (error) {
    customFetchErrorHandler(error, message)
  }
}

// 사용자와 비밀번호 검증
const handleValidateUser = async () => {
  if (!id.value || !currentPassword.value) {
    message.value = '전화번호와 현재 비밀번호를 입력해 주세요.'
    return
  }
  try {
    await customFetch(APIs.GET_USER_WITH_PASSWORD, {
      method: 'POST',
      body: JSON.stringify({
        query: id.value,
        queryType: 'telno',
        password: currentPassword.value,
      }),
    })

    // 성공 처리
    isValidUser.value = true
    message.value = ''
  } catch (error) {
    customFetchErrorHandler(error, message) // 에러 처리
  }
}

// 비밀번호 변경 취소
const cancelChange = async () => {
  isValidUser.value = false
  isValidTelno.value = false
  message.value = ''
}

// 비밀번호 변경
const changePassword = async () => {
  if (!newPassword.value || !confirmPassword.value) {
    message.value = '새 비밀번호와 비밀번호 확인을 입력해 주세요.'
    return
  }

  if (newPassword.value !== confirmPassword.value) {
    message.value = '새 비밀번호와 비밀번호 확인이 일치하지 않습니다.'
    return
  }
  const paramId = isValidTelno.value ? userData.value.telno : id.value
  try {
    await customFetch(APIs.CHANGE_USER_PASSWORD, {
      method: 'POST',
      body: JSON.stringify({
        telno: paramId,
        password: newPassword.value,
      }),
    })

    // 성공 처리
    message.value = ''
    newPassword.value = ''
    confirmPassword.value = ''
    alert('비밀번호가 성공적으로 변경되었습니다.')

    // 상태 초기화
    isValidTelno.value = false
    isValidUser.value = false
  } catch (error) {
    // 에러 처리
    customFetchErrorHandler(error, message)
  }
}

//tab 1,2에 따라 필요한 초기화 및 메시지
watch(activeTab, (newTab) => {
  if (newTab === 'resetPassword') {
    userData.value.telno = localSessionData.telno
    message.value = '인증번호 발송 버튼을 눌러주세요.'
    isValidTelno.value = false
  } else if (newTab === 'changePassword') {
    id.value = localSessionData.telno
    currentPassword.value = '...'
    message.value = '현재 비밀번호를 다시 입력하세요.'
  }
})

// 컴포넌트가 마운트될 때 url인자에서 tab추출 후 초기 tab화면 set
onMounted(() => {
  const tabQuery = route.query.tab
  activeTab.value = tabQuery === '2' ? 'changePassword' : 'resetPassword'
})
</script>

<style scoped>
.tabs {
  margin-bottom: 20px;
}

.q-btn {
  margin-top: 10px;
}

.q-banner {
  margin-top: 20px;
}
</style>
