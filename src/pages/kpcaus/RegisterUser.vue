<template>
  <q-page class="page-wrap">
    <div class="page-title-box">
      <h2 class="page-title">사용자 등록</h2>
    </div>
    <q-card>
      <q-card-section>
        <!-- 전화번호 입력 -->
        <q-input
          v-model="userData.telno"
          label="전화번호"
          hint="전화번호를 입력하세요 (10~11자리)"
          maxlength="11"
          minlength="10"
          :disable="isValidTelno"
          class="custom-input"
          @input="resetTelnoStatus"
        />
        <q-btn
          @click="handleValidateTelno"
          type="button"
          class="custom-btn bd-blue"
          :disable="isValidTelno"
        >
          인증번호 발송
        </q-btn>

        <!-- 인증번호 입력 -->
        <div v-if="authCodeInputMode">
          <q-input
            v-model="userData.authNumber"
            label="인증번호"
            hint="6자리 인증번호를 입력하세요"
            maxlength="6"
            minlength="6"
            @update:model-value="checkAuthNumber"
            class="custom-input size-xl"
          />
          <q-btn @click="handleValidateTelno" type="button" class="custom-btn bd-blue">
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
            hint="영문 숫자 6자리 이상 입력"
            autocomplete="new-password"
          />
          <q-input
            v-model="userData.password2"
            type="password"
            label="비밀번호 확인"
            hint="비밀번호를 다시 입력하세요"
            autocomplete="new-password"
            class="custom-input"
          />
          <q-select
            v-model="userData.role"
            label="사용자 타입"
            :options="roleOptions"
            hint="사용자 타입을 선택하세요"
            class="custom-select"
          />

          <q-input
            v-model="userData.username"
            label="사용자 이름"
            hint="이름을 입력하세요"
            autocomplete="name"
            class="custom-input"
          />
          <q-input
            v-model="userData.email"
            type="email"
            label="이메일"
            hint="이메일을 입력하세요"
            autocomplete="email"
            class="custom-input"
          />
          <q-input
            v-model="userData.postcode"
            type="number"
            label="우편번호"
            hint="우편번호를 입력하세요 (5자리)"
            min="10000"
            max="99999"
            autocomplete="postal-code"
            class="custom-input"
          />
          <q-input
            v-model="userData.addr1"
            label="주소 1"
            hint="주소를 입력하세요"
            autocomplete="address-line1"
            class="custom-input"
          />
          <q-input
            v-model="userData.addr2"
            label="주소 2"
            hint="세부 주소를 입력하세요"
            autocomplete="address-line2"
            class="custom-input"
          />

          <!-- 제출 및 취소 버튼 -->
          <q-btn-group>
            <q-btn @click="handleUpdateSubmit" class="custom-btn bd-blue">입력 내용 제출</q-btn>
            <q-btn @click="cancelSubmit" class="custom-btn bd-grey"> 작업 취소 </q-btn>
          </q-btn-group>
        </div>
      </q-card-section>
    </q-card>
  </q-page>
</template>

<script setup>
import { ref } from 'vue'

//프로젝트별 모듈
import { APIs } from '../../components/kpcaus/APIs'
import { validateNewPassword } from '../../components/kpcaus/validateNewPassword'
import { validateEmail } from '../../components/kpcaus//validateEmail'
import { validateTelno } from '../../components/kpcaus/validateTelno'

//공통모듈
import { customFetch } from '../../components/common/customFetch'
import { customFetchErrorHandler } from '../../components/common/customFetchErrorHandler'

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
    // SMS 전송 API 호출
    const response = await customFetch(APIs.SEND_ONE_SMS, {
      method: 'POST',
      body: JSON.stringify(userData.value), // userData.value를 JSON으로 직렬화
    })

    // 응답 처리
    const responseData = await response.json()
    message.value = responseData.message // 성공 메시지 설정
  } catch (error) {
    customFetchErrorHandler(error, message) // 에러 처리 함수 호출
    return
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
    // VERIFY_CODE API 호출
    await customFetch(APIs.VERIFY_CODE, {
      method: 'POST',
      body: JSON.stringify(userData.value), // userData.value를 JSON으로 직렬화
    })

    // 응답 상태가 성공일 경우
    message.value = '인증번호가 확인되었습니다. 사용자 정보를 입력하세요.' // 성공 메시지 설정
    isValidTelno.value = true // 유효한 전화번호로 상태 변경
    authCodeInputMode.value = false // 인증 코드 입력 모드 비활성화
    userData.value.authNumber = '' // 인증 번호 초기화
    resetUserData() // 사용자 데이터 초기화
  } catch (error) {
    customFetchErrorHandler(error, message) // 에러 처리 함수 호출
    return
  }
}

//작업 취소
const cancelSubmit = async () => {
  isValidTelno.value = false
  message.value = ''
}

// 사둉자 등록 정보 제출 함수
const handleUpdateSubmit = async () => {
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

  // 전송 데이터 구성
  const bodyData = new URLSearchParams({
    ...userData.value, // userData.value의 모든 값 포함
    role: userData.value.role.value, // role 값만 roleValue로 교체
  }).toString()

  // REGISTER_USER API 호출
  try {
    await customFetch(APIs.REGISTER_USER, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded', // 요청 데이터 형식 지정
      },
      body: bodyData, // URL-encoded 데이터 전송
    })
    // 응답 상태가 성공일 경우
    message.value = '사용자가 성공적으로 등록되었습니다.' // 성공 메시지 설정
    isValidTelno.value = false // 전화번호 유효 상태 초기화
  } catch (error) {
    customFetchErrorHandler(error, message) // 에러 처리 함수 호출
    return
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
