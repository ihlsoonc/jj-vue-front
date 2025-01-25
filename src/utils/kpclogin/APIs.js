/**
 * Vue.js에서 사용되는 API 경로 설정 객체
 * - 각 API 엔드포인트를 관리하며, 요청을 보낼 때 해당 경로를 참조하여 사용
 */

import { reactive } from 'vue'

// 베이스 URL 설정
const baseURL = 'http://localhost:9001'

// API 경로 객체
export const APIs = reactive({
  LOGIN: `${baseURL}/login`, // 로그인
  LOGOUT: `${baseURL}/logout`, // 로그아웃
  REGISTER_USER: `${baseURL}/register`, // 사용자 등록
  REISSUE_TOKEN: `${baseURL}/reissue-access-token`, // 사용자 등록

  SEND_ONE_SMS: `${baseURL}/api/sendsms/send-auth-code`, // 전화로 인증번호 전송
  VERIFY_CODE: `${baseURL}/api/sendsms/verify-code`, // 인증번호 검증
  GET_EMAIL_COUNT: `${baseURL}/api/user/get-email-count`, // 이메일 건수 조회(중복 확인용)
  GET_TELNO_COUNT: `${baseURL}/api/user/get-telno-count`, // 전화번호 건수 조회(중복 확인용)

  CHECK_LOGIN_STATUS: `${baseURL}/api/jwt/check-login`, // 로그인 상태 확인
  GET_ROUTE: `${baseURL}/api/route/get-route`, // route정보 조회
  INSERT_ACCESS: `${baseURL}/api/jwt/insert-access`, // 토큰 정보 저장
  UPDATE_USER: `${baseURL}/api/user/update`, // 사용자 정보 수정
  GET_USER_WITH_PASSWORD: `${baseURL}/api/user/getinfo-byquery-and-password`, // 비밀번호 포함 사용자 정보 조회
  CHANGE_USER_PASSWORD: `${baseURL}/api/user/change-password`, // 비밀번호 변경
})
