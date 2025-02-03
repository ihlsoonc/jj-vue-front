import { Dialog } from 'quasar'

/**
 * 서버 요청 중 발생한 오류를 표시
 * @param {Object} error - 오류 객체
 * @param {Ref} message - Vue의 ref로 관리되는 메시지 상태
 */

export const customFetchErrorHandler = (error, message) => {
  // 1. 네트워크 오류 처리
  if (error.data && error.data.message === 'NETWORK_ERROR') {
    message.value = '서버 연결에 문제가 있습니다. 네트워크 상태를 확인해 주세요.'
    return
  }

  // 2. 권한 오류 처리 (401 또는 403)
  if (error.status === 403 || error.status === 401) {
    if (error.data.message == 'REFRESH_INVALID') {
      // 리프레쉬 토큰이 만료되어 다시 로그인이 필요한 경우
      message.value = '세션이 만료되었습니다. \n로그아웃 후 다시 로그인해 주세요.'

      // 사용자에게 팝업으로 알림
      Dialog.create({
        title: '오류', // 팝업 제목
        message: message.value, // 설정된 오류 메시지
        ok: {
          label: '확인', // 확인 버튼 텍스트
          color: 'primary', // 확인 버튼 색상
        },
        persistent: true, // 팝업이 외부 클릭으로 닫히지 않도록 설정
      })
      return
    } else {
      // 세션이 만료되었거나 권한이 없는 경우
      message.value = '세션이 유효하지 않거나 권한이 없습니다. \n로그아웃 후 다시 로그인해 주세요.'

      // 사용자에게 팝업으로 알림
      Dialog.create({
        title: '오류', // 팝업 제목
        message: message.value, // 설정된 오류 메시지
        ok: {
          label: '확인', // 확인 버튼 텍스트
          color: 'primary', // 확인 버튼 색상
        },
        persistent: true, // 팝업이 외부 클릭으로 닫히지 않도록 설정
      })
      return
    }
  } else {
    // 3. 서버에서 응답한 오류 처리
    if (error.data) {
      // 서버에서 제공한 오류 메시지가 있는 경우 이를 설정
      message.value = error.data.message || '오류가 발생하였습니다. 고객 지원에 문의하세요.'
      Dialog.create({
        title: '오류',
        message: error.data.message,
        ok: {
          label: '확인',
          color: 'primary',
        },
      }).onOk(() => {})
    } else {
      // 서버에서 오류 메시지를 제공하지 않은 경우 기본 오류 메시지 설정
      message.value = '오류가 발생하였습니다. 고객 지원에 문의하세요.'
    }
  }
}
