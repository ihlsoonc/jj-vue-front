const routes = [
  {
    path: '/user',
    name: 'user',
    component: () => import('pages/home/HomeMain.vue'),
    children: [
      {
        name: 'home',
        path: '/',
        component: () => import('pages/home/HomeImage.vue'),
      }, // 홈 이미지
      {
        name: 'login',
        path: 'login',
        component: () => import('pages/user/UserLogin.vue'),
      }, // 로그인
      {
        name: 'registerUser',
        path: 'registeruser',
        component: () => import('pages/user/RegisterUser.vue'),
      }, // 사용자 등록
      {
        name: 'updateUser',
        path: 'updateuser',
        component: () => import('pages/user/UpdateUser.vue'),
      }, // 사용자 정보 수정
      {
        name: 'viewUser',
        path: 'viewuser',
        component: () => import('pages/user/ViewUser.vue'),
      }, // 사용자 정보 수정
      {
        name: 'changePassword',
        path: 'changepassword',
        component: () => import('pages/user/ChangeUserPassword.vue'),
      }, // 비밀번호 변경
    ],
  },
  // Always leave this as last one,
  // but you can also remove it
  {
    path: '/:catchAll(.*)*',
    component: () => import('pages/ErrorNotFound.vue'),
  },
]

export default routes
