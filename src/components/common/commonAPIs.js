import { reactive } from 'vue'

// 베이스 URL 설정
const baseURL = 'http://localhost:9001'

// API 경로 객체
export const APIs = reactive({
  REISSUE_TOKEN: `${baseURL}/reissue-access-token`, // 사용자 등록

  GET_ROUTE: `${baseURL}/api/route/get-route`, // route정보 조회
  INSERT_ACCESS: `${baseURL}/api/jwt/insert-access`, // 토큰 정보 저장
})
