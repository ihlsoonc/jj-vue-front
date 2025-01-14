import customFetch from './customFetch'
import { APIs } from './APIs'

// 전화번호 중복 확인 및 유효성 검사를 수행하는 함수
export const validateTelno = async (telno) => {
  // 전화번호 형식을 확인하는 함수
  const validateTelnoFormat = () => {
    const telnoPattern = /^\d{10,11}$/ // 전화번호는 10~11자리 숫자
    if (!telnoPattern.test(telno)) {
      return {
        success: false,
        message: '유효하지 않은 전화번호 형식입니다. 확인해 주세요.',
      }
    }
    return { success: true, message: '' }
  }

  // 전화번호 중복 여부를 확인하는 함수
  const checkDuplicateTelno = async () => {
    try {
      // 서버로 요청
      const response = await customFetch(APIs.GET_TELNO_COUNT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json', // JSON 형식의 요청
        },
        body: JSON.stringify({
          telno: telno,
        }),
      })

      // 응답 처리
      const responseData = await response.json()
      const telnoCount = responseData.telno_count // 서버 응답에서 전화번호 카운트 추출

      if (telnoCount > 0) {
        return {
          success: false,
          message: '중복된 전화번호가 있습니다. 다시 입력해주세요.',
        }
      } else {
        return {
          success: true,
          message: '사용 가능한 전화번호입니다.',
        }
      }
    } catch (error) {
      console.error('telno dup check error:', error)
      return {
        success: false,
        message: '전화번호 확인 중 오류가 발생했습니다.',
      }
    }
  }

  // 전화번호 형식 검사를 실행
  const formatResult = validateTelnoFormat()
  if (!formatResult.success) {
    return formatResult // 형식이 잘못된 경우 즉시 반환
  }

  // 전화번호 중복 여부를 확인
  const duplicateResult = await checkDuplicateTelno()
  return duplicateResult
}
