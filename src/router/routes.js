const routes = [
  {
    path: '/kpcaus',
    name: 'kpcaus',
    component: () => import('pages/kpcaus/KpcausMain.vue'),
    children: [
      {
        name: 'home',
        path: '/',
        component: () => import('pages/kpcaus/KpcausHomeImage.vue'),
      }, // 홈 이미지
      {
        name: 'login',
        path: 'login',
        component: () => import('pages/kpcaus/UserLogin.vue'),
      }, // 로그인
      {
        name: 'registerUser',
        path: 'registeruser',
        component: () => import('pages/kpcaus/RegisterUser.vue'),
      }, // 사용자 등록
      {
        name: 'updateUser',
        path: 'updateuser',
        component: () => import('pages/kpcaus/UpdateUser.vue'),
      }, // 사용자 정보 수정
      {
        name: 'changePassword',
        path: 'changepassword',
        component: () => import('pages/kpcaus/ChangeUserPassword.vue'),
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
