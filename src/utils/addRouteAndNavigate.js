import { customFetch } from './customFetch'
/**
 * addRouteAndNavigate
 * - 사용자 동작(routeName)과 parentRouteName에 따라 URL을 결정하고 해당 URL로 라우팅
 * - URL이 유효하지 않거나 에러 발생 시 경고 또는 에러를 로깅
 *
 * @param {string} parentRouteName - router.js의 parent route name : 'kpclogin' 'kpcnrm' 등  : sessionContext와 다름을 유의하세요.
 * @param {string} routeName - 수행하려는 동작 (예: "login", "home", "UpdateUser")
 * @param {Object} [query=null] - 라우팅 시 전달할 쿼리 매개변수, null이 기본값
 */
export const addRouteAndNavigate = async (router, parentRouteName, routeName, query = null) => {
  // home 또는 login 경로일 경우, 단순 라우팅 처리 후 반환
  if (routeName == 'home' || routeName == 'login' || routeName == 'registerUser') {
    await router.push({ name: routeName, ...(query && { query }) })
    return
  }

  // 부모 라우트 존재 여부 확인
  if (!router.hasRoute(parentRouteName)) {
    alert(`루트 정의를 다시 확인하세요.\n parent route에 ${parentRouteName}이 정의되지 않았습니다.`)
    return
  }

  // 자식에 이미 routeName으로 지정된 route가 있으면 해당 정의로 navigate
  const parentRoute = router.getRoutes().find((route) => route.name === parentRouteName)
  if (parentRoute.children.find((child) => child.name === routeName)) {
    alert(`루트 ${routeName}가 이미 정의되어 있습니다.\n 정의된 루트로 이동합니다.`)
    await router.push({ name: routeName, ...(query && { query }) })
    return
  }

  //새로운 route추가하고 이동
  // routeName에 따라 경로 및 DB 조회 키 설정
  const path = `/${parentRouteName}/${routeName.toLowerCase()}` // 완전한 경로 생성

  // DB에서 component 정보를 가져오기
  let component
  try {
    component = await fetchComponentFromDB(parentRouteName, routeName)
  } catch (error) {
    alert(error.data.message) // 에러 메시지를 사용자에게 경고
    console.error(error) // 에러 로그 출력
    return
  }

  // 부모 라우트 자식 경로 확인 및 추가
  if (!parentRoute.children.find((child) => child.name === routeName)) {
    router.addRoute(parentRouteName, {
      name: routeName,
      path: routeName.toLowerCase(), // 소문자로 경로 설정
      component: await component(), // 동적으로 가져온 컴포넌트 설정
    })
  }

  // query가 있는 경우 라우트 이동 시 포함
  if (query && typeof query === 'object' && Object.keys(query).length > 0) {
    await router.push({ path, query })
  } else {
    await router.push({ path }) // query가 없을 경우 단순 이동
  }
}

//db에서 modulename 조회 -예: key는 'kpclogin/updateuser' module은 'UpdateUser.vue'
const fetchComponentFromDB = async (parentRouteName, routeName) => {
  const moduleDirectory = `../components/${parentRouteName}` // 모듈 경로 기본 디렉터리
  const key = `${parentRouteName}/${routeName.toLowerCase()}` // DB에서 조회할 키
  try {
    const response = await customFetch(`http://localhost:9001/api/route/get-route`, {
      method: 'POST',
      body: JSON.stringify({
        key: key, // 요청에 사용할 키
      }),
    })

    // 응답 데이터(JSON) 파싱
    const data = await response.json()
    const moduleName = data.module // 서버에서 반환된 모듈 이름

    // 모듈 경로 생성
    const resolvedPath = `${moduleDirectory}/${moduleName}`
    console.log(`Resolved Module Path: ${resolvedPath}`)

    // 동적으로 컴포넌트를 가져오는 함수 반환
    return () => import(resolvedPath).then((module) => module.default)
  } catch (error) {
    console.error('Error fetching route:', error) // 에러 로그 출력

    // 에러 발생 시 Promise를 reject
    return Promise.reject(error)
  }
}
