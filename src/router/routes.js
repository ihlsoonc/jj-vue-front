const routes = [
  {
    path: '/kpclogin',
    name: 'kpclogin',
    component: () => import('components/kpclogin/KpcloginMain.vue'),
    children: [
      {
        name: 'home',
        path: '/',
        component: () => import('components/kpclogin/KpcloginHomeImage.vue'),
      }, // 홈 이미지
      {
        name: 'login',
        path: 'login',
        component: () => import('components/kpclogin/UserLogin.vue'),
      }, // 로그인
      {
        name: 'registerUser',
        path: 'registeruser',
        component: () => import('components/kpclogin/RegisterUser.vue'),
      }, // 사용자 등록
      // {
      //   name: 'updateUser',
      //   path: 'updateuser',
      //   component: () => import('components/kpclogin/UpdateUser.vue'),
      // }, // 사용자 정보 수정
      {
        name: 'changePassword',
        path: 'changepassword',
        component: () => import('components/kpclogin/ChangeUserPassword.vue'),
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
