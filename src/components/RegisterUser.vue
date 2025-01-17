<template>
  <q-card>
    <q-card-section>
      <h6 class="text-center">새로운 사용자 등록</h6>
      <!-- 전화번호 입력 -->
      <q-input
        v-model="userData.telno"
        label="전화번호"
        filled
        outlined
        hint="전화번호를 입력하세요 (10~11자리)"
        maxlength="11"
        minlength="10"
        :disable="isValidTelno"
        @input="resetTelnoStatus"
      />
      <q-btn
        @click="handleValidateTelno"
        type="button"
        color="primary"
        class="q-mt-md"
        :disable="isValidTelno"
      >
        인증번호 발송
      </q-btn>

      <!-- 인증번호 입력 -->
      <div v-if="authCodeInputMode" class="q-mt-md">
        <q-input
          v-model="userData.authNumber"
          label="인증번호"
          filled
          outlined
          hint="6자리 인증번호를 입력하세요"
          maxlength="6"
          minlength="6"
          @update:model-value="checkAuthNumber"
        />
        <q-btn @click="handleValidateTelno" type="button" color="primary" outline class="q-mt-sm">
          재발송
        </q-btn>
      </div>
    </q-card-section>
    <q-card-section>
      <!-- 메시지 박스 -->
      <q-banner v-if="message" class="q-mt-md" type="warning">
        {{ message }}
      </q-banner>

      <!-- 사용자 정보 입력 -->
      <div v-if="isValidTelno" class="q-mt-md">
        <q-input
          v-model="userData.password"
          type="password"
          label="비밀번호"
          filled
          outlined
          hint="영문 숫자 6자리 이상 입력"
          autocomplete="new-password"
        />
        <q-input
          v-model="userData.password2"
          type="password"
          label="비밀번호 확인"
          filled
          outlined
          hint="비밀번호를 다시 입력하세요"
          autocomplete="new-password"
          class="q-mt-sm"
        />
        <q-select
          v-model="userData.role"
          label="사용자 타입"
          filled
          outlined
          :options="roleOptions"
          hint="사용자 타입을 선택하세요"
          class="q-mt-md"
        />

        <q-input
          v-model="userData.username"
          label="사용자 이름"
          filled
          outlined
          hint="이름을 입력하세요"
          autocomplete="name"
          class="q-mt-sm"
        />
        <q-input
          v-model="userData.email"
          type="email"
          label="이메일"
          filled
          outlined
          hint="이메일을 입력하세요"
          autocomplete="email"
          class="q-mt-sm"
        />
        <q-input
          v-model="userData.postcode"
          type="number"
          label="우편번호"
          filled
          outlined
          hint="우편번호를 입력하세요 (5자리)"
          min="10000"
          max="99999"
          autocomplete="postal-code"
          class="q-mt-sm"
        />
        <q-input
          v-model="userData.addr1"
          label="주소 1"
          filled
          outlined
          hint="주소를 입력하세요"
          autocomplete="address-line1"
          class="q-mt-sm"
        />
        <q-input
          v-model="userData.addr2"
          label="주소 2"
          filled
          outlined
          hint="세부 주소를 입력하세요"
          autocomplete="address-line2"
          class="q-mt-sm"
        />

        <!-- 제출 및 취소 버튼 -->
        <div class="q-mt-lg">
          <q-btn @click="handleSubmit" color="primary">입력 내용 제출</q-btn>
          <q-btn @click="cancelSubmit" color="secondary" flat class="q-ml-sm"> 작업 취소 </q-btn>
        </div>
      </div>
    </q-card-section>
  </q-card>
</template>

<script setup>
import { ref } from 'vue'
import { validateNewPassword } from '../utils/validateNewPassword'
import { validateEmail } from '../utils/validateEmail'
import { validateTelno } from '../utils/validateTelno'
import { APIs } from '../utils/APIs'
import { messageCommon } from '../utils/messageCommon'

// 사용자 데이터 초기화
const userData = ref({
  userid: '',
  password: '',
  password2: '',
  username: '',
  email: '',
  telno: '',
  postcode: '',
  addr1: '',
  addr2: '',
  role: '',
})

// 사용자 역할 옵션 정의 (배열로 선언)
const roleOptions = [
  { label: '총괄 관리자', value: 'admin' },
  { label: '대회 운영자', value: 'adminm' },
  { label: '일반 사용자', value: 'user' },
]
const isValidTelno = ref(false)
const authCodeInputMode = ref(false)
const message = ref('')

// 전화번호 중복을 확인하고 인증 번호를 보냄.
const handleValidateTelno = async () => {
  const result = await validateTelno(userData.value.telno)
  if (!result.success) {
    alert(result.message) // 검증 실패 메시지 출력
    message.value = ''
    return
  }

  userData.value.authNumber = ''
  authCodeInputMode.value = true

  try {
    const response = await fetch(APIs.SEND_ONE_SMS, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json', // JSON 형식의 요청 데이터
      },
      body: JSON.stringify(userData.value), // userData.value를 JSON으로 직렬화
    })

    if (!response.ok) {
      const errorResponse = await response.json()
      message.value = errorResponse.message
      return
    } else {
      const responseData = await response.json() // 응답 데이터를 JSON으로 변환
      message.value = responseData.message // 메시지 설정
    }
  } catch (error) {
    handleError(error) // 에러 처리 함수 호출
  }
}

//전화번호를 변경한 경우
const resetTelnoStatus = () => {
  message.value = '전화번호가 변경되었습니다. 인증번호 발송을 눌러주세요.'
  isValidTelno.value = false
}

//인증번호가 입력된 경우
const checkAuthNumber = () => {
  if (userData.value.authNumber.length === 6) compareAuthNumber()
}

//입력된 인증번호를 서버에 요청하여 비교
const compareAuthNumber = async () => {
  try {
    const response = await fetch(APIs.VERIFY_CODE, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json', // JSON 형식의 요청 데이터
      },
      body: JSON.stringify(userData.value), // userData.value를 JSON으로 직렬화
    })

    if (!response.ok) {
      // 응답 상태가 오류일 경우
      const errorResponse = await response.json() // 에러 응답 데이터를 JSON으로 변환
      message.value = errorResponse.message // 에러 메시지 설정
      return // 함수 종료
    } else {
      // 응답 상태가 성공일 경우
      message.value = '인증번호가 확인되었습니다.' // 성공 메시지 설정
      isValidTelno.value = true // 유효한 전화번호로 상태 변경
      authCodeInputMode.value = false // 인증 코드 입력 모드 비활성화
      userData.value.authNumber = '' // 인증 번호 초기화
      resetUserData() // 사용자 데이터 초기화
    }
  } catch (error) {
    handleError(error) // 에러 처리 함수 호출
  }
}

//작업 취소
const cancelSubmit = async () => {
  isValidTelno.value = false
  message.value = ''
}

// 제출 함수
const handleSubmit = async () => {
  if (!validateInput()) return

  // 비밀번호 검증
  const passwordResult = validateNewPassword(userData.value.password)
  if (!passwordResult.isValid) {
    alert(passwordResult.message) // 검증 실패 메시지 출력
    return
  }

  // 이메일 검증
  const emailResult = await validateEmail(userData.value.email, userData.value.telno)
  if (!emailResult.success) {
    alert(emailResult.message) // 검증 실패 메시지 출력
    return
  }
  const bodyData = new URLSearchParams({
    ...userData.value, // userData.value의 모든 값 포함
    role: userData.value.role.value, // role 값만 roleValue로 교체
  }).toString()

  try {
    const response = await fetch(APIs.REGISTER_USER, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded', // 요청 데이터 형식 지정
      },
      body: bodyData,
    })

    if (!response.ok) {
      // 응답 상태가 오류일 경우
      // const errorResponse = await response.json()
      const errorResponse = response
      message.value = errorResponse.message // 에러 메시지 설정
      return // 함수 종료
    } else {
      // 응답 상태가 성공일 경우
      message.value = '사용자가 성공적으로 등록되었습니다.' // 성공 메시지 설정
      isValidTelno.value = false // 전화번호 유효 상태 초기화
    }
  } catch (error) {
    handleError(error) // 에러 처리 함수 호출
  }
}

// 입력값 검증
const validateInput = () => {
  const { password, password2, username } = userData.value
  if (!password) {
    message.value = '비밀번호를 입력해 주세요. (영문과 숫자로 구성된 6자리 이상)'
    return false
  }
  if (!password2) {
    message.value = '확인 비밀번호를 입력해 주세요.'
    return false
  }
  if (password !== password2) {
    message.value = '비밀번호가 일치하지 않습니다.'
    return false
  }
  if (!username) return alert('사용자 이름을 입력해 주세요.') && false
  return true
}

// 입력 필드 리셋
function resetUserData() {
  const telno = userData.value.telno // 기존 전화번호 값 저장
  userData.value = {
    telno, // 기존 전화번호 유지
    password: '',
    password2: '',
    username: '',
    email: '',
    postcode: '',
    addr1: '',
    addr2: '',
    role: '',
  }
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
</script>

<style scoped>
/* 화면 맨 상단에 위치하도록 여백 제거 */
.no-padding {
  margin: 0;
  padding: 0;
}
.full-width {
  width: 100%;
}
.common-container {
  padding: 20px;
}
.message-box {
  margin-top: 10px;
  color: red;
}
.input-box label {
  display: block;
  margin: 10px 0;
}
</style>
