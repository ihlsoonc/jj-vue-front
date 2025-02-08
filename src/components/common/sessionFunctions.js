/**
 * Session Context 관련 유틸리티 함수
 * - 브라우저의 `sessionStorage`를 사용하여 사용자 세션 데이터를 관리
 * - 값은 string으로 저장되므로 숫자형태는 get한 값을 숫자로 변환하는 것이 필요.
 */

// Session Context 저장 함수
export const setSessionContext = (context) => {
  const contextKey = 'sessionContext' // 고정된 키로 저장
  sessionStorage.setItem(contextKey, context)

  // 로그 출력
  console.log(`----- 세션 context 세팅 : Key = ${contextKey}, Value = ${context}`)
}

// Session Context 가져오기 함수
export const getSessionContext = () => {
  const contextKey = 'sessionContext' // 고정된 키로 조회
  const context = sessionStorage.getItem(contextKey) || null

  // 로그 출력
  console.log(`----- 세션 Context 조회 : Key = ${contextKey}, Value = ${context}`)

  return context
}

// context내에 특정 데이터를 저장하는 함수
export const setSessionData = (context, data) => {
  Object.entries(data).forEach(([key, value]) => {
    const sessionKey = `${context}_${key}`
    sessionStorage.setItem(sessionKey, value)

    // 로그 출력
    console.log(`----- 세션 ${context} 에 데이터 저장 : Key = ${sessionKey}, Value = ${value}`)
  })
}

// context내의 특정 데이터를 가져오는 함수
export const getSessionData = (context, keys) => {
  const result = {}

  keys.forEach((key) => {
    const sessionKey = `${context}_${key}`
    const value = sessionStorage.getItem(sessionKey) || null

    if (value === null) {
      // 값이 없는 경우 콘솔 로그 출력
      console.log(`해당되는 세션 데이터가 없습니다.: Key = ${sessionKey}`)
    } else {
      // 값이 있는 경우 로그 출력
      console.log(`조회된 세션 데이터 :  Key = ${sessionKey}, Value = ${value}`)
    }

    result[key] = value
  })

  return result
}

// context내의 특정 데이터를 삭제하는 함수
export const removeSessionData = (context, keys) => {
  keys.forEach((key) => {
    const sessionKey = `${context}_${key}`
    if (sessionStorage.getItem(sessionKey)) {
      sessionStorage.removeItem(sessionKey)

      // 로그 출력
      console.log(`세션 데이터 삭제 : Key = ${sessionKey}`)
    } else {
      console.log(`삭제할 세션 데이터가 없습니다. : Key = ${sessionKey}`)
    }
  })
}

// 특정 context에 해당하는 모든 데이터를 삭제하는 함수
export const clearSessionByContext = (context) => {
  console.log(`----- 삭제할 세션 context: ${context}`)

  Object.keys(sessionStorage).forEach((key) => {
    if (key.startsWith(context)) {
      sessionStorage.removeItem(key)
      console.log(`context내의 모든 데이터가 삭제되었습니다. : Key = ${key}`)
    }
  })
}
//**
//  * Session Context 관련 유틸리티 함수
//  * - 브라우저의 `localStorage`를 사용하여 사용자 세션 데이터를 관리
//  * - 값은 string으로 저장되므로 숫자형태는 get한 값을 숫자로 변환하는 것이 필요.
//  */

// // Session Context 저장 함수
// export const setSessionContext = (context) => {
//   const contextKey = 'sessionContext' // 고정된 키로 저장
//   localStorage.setItem(contextKey, context)

//   // 로그 출력
//   console.log(`----- 세션 context 세팅 : Key = ${contextKey}, Value = ${context}`)
// }

// // Session Context 가져오기 함수
// export const getSessionContext = () => {
//   const contextKey = 'sessionContext' // 고정된 키로 조회
//   const context = localStorage.getItem(contextKey) || null

//   // 로그 출력
//   console.log(`----- 세션 Context 조회 : Key = ${contextKey}, Value = ${context}`)

//   return context
// }

// // context내에 특정 데이터를 저장하는 함수
// export const setSessionData = (context, data) => {
//   Object.entries(data).forEach(([key, value]) => {
//     const sessionKey = `${context}_${key}`
//     localStorage.setItem(sessionKey, value)

//     // 로그 출력
//     console.log(`----- 세션 ${context} 에 데이터 저장 : Key = ${sessionKey}, Value = ${value}`)
//   })
// }

// // context내의 특정 데이터를 가져오는 함수
// export const getSessionData = (context, keys) => {
//   const result = {}

//   keys.forEach((key) => {
//     const sessionKey = `${context}_${key}`
//     const value = localStorage.getItem(sessionKey) || null

//     if (value === null) {
//       // 값이 없는 경우 콘솔 로그 출력
//       console.log(`해당되는 세션 데이터가 없습니다.: Key = ${sessionKey}`)
//     } else {
//       // 값이 있는 경우 로그 출력
//       console.log(`조회된 세션 데이터 :  Key = ${sessionKey}, Value = ${value}`)
//     }

//     result[key] = value
//   })

//   return result
// }

// // context내의 특정 데이터를 삭제하는 함수
// export const removeSessionData = (context, keys) => {
//   keys.forEach((key) => {
//     const sessionKey = `${context}_${key}`
//     if (localStorage.getItem(sessionKey)) {
//       localStorage.removeItem(sessionKey)

//       // 로그 출력
//       console.log(`세션 데이터 삭제 : Key = ${sessionKey}`)
//     } else {
//       console.log(`삭제할 세션 데이터가 없습니다. : Key = ${sessionKey}`)
//     }
//   })
// }

// // 특정 context에 해당하는 모든 데이터를 삭제하는 함수
// export const clearSessionByContext = (context) => {
//   console.log(`----- 삭제할 세션 context: ${context}`)

//   Object.keys(localStorage).forEach((key) => {
//     if (key.startsWith(context)) {
//       localStorage.removeItem(key)
//       console.log(`context내의 모든 데이터가 삭제되었습니다. : Key = ${key}`)
//     }
//   })
// }
