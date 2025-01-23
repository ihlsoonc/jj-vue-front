/**
 * navigate
 * - 사용자 동작(routeName)과 세션 컨텍스트(sessionContext)에 따라 URL을 결정하고 해당 URL로 라우팅
 * - URL이 유효하지 않거나 에러 발생 시 경고 또는 에러를 로깅
 *
 * @param {string} sessionContext - 세션 컨텍스트 (예: "kpclogin","kpcmain"등 여러 context에 따라
 * 경로가 달라질때만 사용 : 현재는 sessionContext는 사용하지 않음
 * @param {string} routeName - 수행하려는 동작 (예: "login", "home", "updateUser")
 * @param {Object} [query=null] - 라우팅 시 전달할 쿼리 매개변수  화면 tab번호 등, null이 기본값
 */

export const navigate = (router, sessionContext, routeName, query = null) => {
  try {
    router.push({ name: routeName, ...(query && { query }) })
  } catch (err) {
    alert('현재 화면이 없습니다. : ' + err.message)
  }
}
