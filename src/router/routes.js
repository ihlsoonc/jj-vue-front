const routes = [
  {
    path: '/kpcaus',
    name: 'kpcaus',
    component: () => import('components/kpcaus/KpcausMain.vue'),
    children: [
      {
        name: 'home',
        path: '/',
        component: () => import('components/kpcaus/KpcausHomeImage.vue'),
      }, // 홈 이미지
      {
        name: 'login',
        path: 'login',
        component: () => import('components/kpcaus/UserLogin.vue'),
      }, // 로그인
      {
        name: 'registerUser',
        path: 'registeruser',
        component: () => import('components/kpcaus/RegisterUser.vue'),
      }, // 사용자 등록
      {
        name: 'updateUser',
        path: 'updateuser',
        component: () => import('components/kpcaus/UpdateUser.vue'),
      }, // 사용자 정보 수정
      {
        name: 'changePassword',
        path: 'changepassword',
        component: () => import('components/kpcaus/ChangeUserPassword.vue'),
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
