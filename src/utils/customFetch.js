/**
 * Fetch API를 사용하여 Axios와 같은 요청/응답 인터셉터 기능을 구현
 * - 요청 시 액세스 토큰을 자동으로 헤더에 추가
 * - 401 응답 상태 코드 처리 및 토큰 재발급 로직 포함
 * - 네트워크 오류와 기타 상태 코드에 대한 에러 처리
 * - fetch결과가 200이 아닌 경우 promise.error를 reject하므로
 *    customFech를 사용하는 프로그램은 customFetch에서 catch에서 200이외의 처리함.
 */

import {
  getSessionContext,
  fetchSessionData,
  removeSessionData,
  saveSessionData,
} from '../utils/sessionFunctions'

const baseURL = 'http://localhost:9001' // API 호출의 기본 URL 설정

/**
 * 공통 fetch 함수 구현
 * @param {string} url - 요청할 API의 경로 또는 URL
 * @param {object} options - fetch 호출 옵션 (method, headers, body 등 포함)
 * @returns {Promise} - 성공 시 JSON 데이터를 반환, 실패 시 에러 객체를 반환
 */
async function customFetch(url, options = {}) {
  const sessionContext = getSessionContext() // 세션 컨텍스트 가져오기

  // 기본 헤더 설정
  const headers = {
    ...options.headers,
    ...(!options.body || !(options.body instanceof FormData)
      ? { 'Content-Type': 'application/json' }
      : {}),
  }
  // 세션에서 액세스 토큰 가져오기
  const accessTokenObj = fetchSessionData(sessionContext, ['authToken'])
  const accessToken = accessTokenObj ? accessTokenObj.authToken : null
  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}` // Authorization 헤더에 액세스 토큰 추가
  }

  // 절대 경로가 아닌 경우 baseURL을 추가
  const finalURL = url.startsWith('http') ? url : `${baseURL}${url}`

  try {
    // fetch API 호출
    const response = await fetch(finalURL, {
      ...options,
      headers,
      credentials: 'include', // 쿠키 포함 설정
    })

    // 응답이 성공적인 경우
    if (response.ok) {
      return response
    } else {
      let errorData = {}

      // 실패 응답 처리
      try {
        errorData = await response.json() // JSON 파싱 시도
        console.log('In fetch interceptor: 오류 발생', {
          status: response.status,
          errorCode: errorData.errorCode,
          message: errorData.message,
          timestamp: errorData.timestamp,
        })
      } catch {
        // JSON 파싱 실패 시 기본 오류 메시지 설정
        errorData.message = '서버 응답이 올바르지 않습니다.'
      }

      // 401 Unauthorized 처리
      if (response.status === 401) {
        const errorCode = errorData?.errorCode

        // 토큰 만료 또는 유효하지 않은 경우 토큰 재발급
        if (['ACCESS_EXPIRED', 'ACCESS_INVALID'].includes(errorCode)) {
          return handleTokenReissue(url, options, sessionContext, headers)
        } else {
          removeSessionAndLog(sessionContext, '기타 401 에러')
        }
      }

      // 기타 에러 반환
      return Promise.reject({ status: response.status, data: errorData })
    }
  } catch (error) {
    // 네트워크 오류 처리
    return Promise.reject({ message: '네트워크 오류 발생', details: error })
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
async function handleTokenReissue(url, options, sessionContext, headers) {
  try {
    // 기존 액세스 토큰 가져오기
    const accessTokenObj = fetchSessionData(sessionContext, ['authToken'])
    const accessToken = accessTokenObj ? accessTokenObj.authToken : null

    // 토큰 재발급 요청
    const reissueResponse = await fetch(`${baseURL}/reissue-access-token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ username: '', role: '' }), // 필요한 요청 본문 추가
      credentials: 'include',
    })

    if (reissueResponse.ok) {
      const newAccessToken = reissueResponse.headers.get('authorization')?.replace('Bearer ', '') // 새 토큰 추출
      console.log('access token이 재발급되었습니다.')
      if (newAccessToken) {
        saveSessionData(sessionContext, { authToken: newAccessToken }) // 새 토큰 저장
        return customFetch(url, {
          ...options,
          headers: {
            ...headers,
            Authorization: `Bearer ${newAccessToken}`,
          },
        }) // 원래 요청 재시도
      }
    }

    // 재발급 실패 시 처리
    removeSessionAndLog(sessionContext, '토큰 재발급 실패')
    return Promise.reject({ status: 401, data: { message: '토큰 재발급 실패' } })
  } catch (error) {
    // 재발급 중 오류 처리
    console.error('In fetch interceptor: 토큰 재발급 중 오류 발생', error)
    removeSessionAndLog(sessionContext, '토큰 재발급 중 오류')
    return Promise.reject({ message: '토큰 재발급 중 오류 발생', details: error })
  }
}

/**
 * 세션 삭제 및 로그 출력
 * @param {object} sessionContext - 세션 컨텍스트
 * @param {string} reason - 로그에 출력할 이유
 */
function removeSessionAndLog(sessionContext, reason) {
  console.log(`In fetch interceptor: ${reason}`)
  removeSessionData(sessionContext, ['authToken', 'username']) // 세션 데이터 삭제
}

export default customFetch
