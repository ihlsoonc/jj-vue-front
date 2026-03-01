import { clearSessionByContext } from './sessionFunctions'
// import { APIs } from './commonAPIs'
import { useFetch } from '@vueuse/core'

/**
 * 공통 useFetch 함수 구현
 * @param {string} url - 요청할 API의 경로 또는 URL
 * @param {object} options - fetch 호출 옵션 (method, headers, body 등 포함)
 * @returns {Promise} - 성공 시 JSON 데이터를 반환, 실패 시 에러 객체를 반환
 */
export const customFetch = async (url, options = {}) => {
  // 헤더 설정(FormData(화일 upload/download등) 를 제외하고 기본 json으로)
  const headers = {
    ...(options.headers || {}),
    ...((!options.headers || !options.headers['Content-Type']) &&
    (!options.body || !(options.body instanceof FormData))
      ? { 'Content-Type': 'application/json' }
      : {}),
  }

  try {
    // useFetch API 호출
    const { response } = await useFetch(url, {
      ...options,
      headers,
      credentials: 'include', // 쿠키 포함 설정
    })

    // 응답이 성공적인 경우는 그대로 반환
    if (response && response.value.ok) {
      return response.value
    } else {
      let errorData = {}

      // 실패 응답 처리

      errorData = await response.value.json() // JSON 파싱
      console.log('In fetch interceptor: 오류 발생', {
        status: response.value.status,
        errorCode: errorData.errorCode,
        message: errorData.message,
        timestamp: errorData.timestamp,
      })

      return Promise.reject({ status: response.value.status, data: errorData })
    }
  } catch (error) {
    // fech 시도가 수행되지 오류 (네트워크 오류 처리)
    console.log('custom fetch failed : ', error)
    return Promise.reject({ status: 500, data: { message: 'NETWORK_ERROR' } })
  }
}

export const removeSessionAndLog = (sessionContext, reason) => {
  console.log(`In use fetch interceptor removing session data for : ${reason}`)
  clearSessionByContext(sessionContext) // 세션 데이터 삭제
}
