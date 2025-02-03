import {
  getSessionContext,
  getSessionData,
  setSessionData,
  clearSessionByContext,
} from './sessionFunctions'
import { APIs } from './commonAPIs'
import { useFetch } from '@vueuse/core'

/**
 * 공통 useFetch 함수 구현
 * @param {string} url - 요청할 API의 경로 또는 URL
 * @param {object} options - fetch 호출 옵션 (method, headers, body 등 포함)
 * @returns {Promise} - 성공 시 JSON 데이터를 반환, 실패 시 에러 객체를 반환
 */
export const customFetch = async (url, options = {}) => {
  const sessionContext = getSessionContext() // 세션 컨텍스트 가져오기

  // 헤더 설정(FormData(화일 upload/download등) 를 제외하고 기본 json으로)
  const headers = {
    ...(options.headers || {}),
    ...((!options.headers || !options.headers['Content-Type']) &&
    (!options.body || !(options.body instanceof FormData))
      ? { 'Content-Type': 'application/json' }
      : {}),
  }

  // 세션에서 액세스 토큰 가져오기
  const accessTokenObj = getSessionData(sessionContext, ['authToken'])
  const accessToken = accessTokenObj ? accessTokenObj.authToken : null
  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}` // Authorization 헤더에 액세스 토큰 추가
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
      // 401 Unauthorized 처리
      if (response.value.status === 401) {
        const errorCode = errorData?.errorCode

        // 토큰 만료 또는 유효하지 않은 경우 토큰 재발급
        if (['ACCESS_EXPIRED', 'ACCESS_INVALID'].includes(errorCode)) {
          return handleTokenReissue(url, options, sessionContext, headers)
        } else {
          removeSessionAndLog(sessionContext, '기타 401 에러')
        }
      }

      // 토큰만료 이외의 오류에는 서버의 응답을 반환
      return Promise.reject({ status: response.value.status, data: errorData })
    }
  } catch (error) {
    // fech 시도가 수행되지 오류 (네트워크 오류 처리)
    console.log('custom fetch failed : ', error)
    return Promise.reject({ status: 500, data: { message: 'NETWORK_ERROR' } })
  }
}

/**
 * 토큰 재발급 처리
 * @param {string} url - 원래 요청 URL
 * @param {object} options - 원래 요청 옵션
 * @param {object} sessionContext - 세션 컨텍스트
 * @param {object} headers - 요청 헤더
 * @returns {Promise} - 재발급 성공 시 원래 요청 재시도, 실패 시 에러 반환
 */
export const handleTokenReissue = async (url, options, sessionContext, headers) => {
  try {
    // 기존 액세스 토큰 가져오기
    const accessTokenObj = getSessionData(sessionContext, ['authToken'])
    const accessToken = accessTokenObj ? accessTokenObj.authToken : null
    // 토큰 재발급 요청
    const { data: reissueData, response: reissueResponse } = await useFetch(APIs.REISSUE_TOKEN, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ username: '', role: '' }), // 필요한 요청 본문 추가
      credentials: 'include',
    }).json()

    if (reissueResponse.value && reissueResponse.value.ok) {
      const newAccessToken = reissueResponse.value.headers
        .get('authorization')
        ?.replace('Bearer ', '') // 새 토큰 추출
      console.log('access token이 만료되어 재발급되었습니다.')
      if (newAccessToken) {
        setSessionData(sessionContext, { authToken: newAccessToken }) // 새 토큰 저장
        return customFetch(url, {
          ...options,
          headers: {
            ...headers,
            Authorization: `Bearer ${newAccessToken}`,
          },
        }) // 원래 요청 재시도
      }
    } else {
      if (reissueData.value?.errorCode === 'REFRESH_INVALID') {
        //refresh 만료로 재발급 실패
        removeSessionAndLog(sessionContext, '토큰 재발급 실패')
        return Promise.reject({ status: 401, data: { message: 'REFRESH_INVALID' } })
      } else {
        //기타 이유로 재발급 실패
        removeSessionAndLog(sessionContext, '토큰 재발급 실패')
        return Promise.reject({ status: 401, data: { message: 'REFRESH_INVALID' } })
      }
    }
  } catch (error) {
    // 재발급 시도 실패
    console.error('In use fetch interceptor: 토큰 재발급 중 오류 발생', error)
    removeSessionAndLog(sessionContext, '토큰 재발급 중 오류')
    return Promise.reject({ status: 401, data: { message: 'REFRESH_INVALID' } })
  }
}

export const removeSessionAndLog = (sessionContext, reason) => {
  console.log(`In use fetch interceptor removing session data for : ${reason}`)
  clearSessionByContext(sessionContext) // 세션 데이터 삭제
}
