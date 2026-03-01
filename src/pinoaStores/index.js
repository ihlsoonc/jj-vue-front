import { store } from 'quasar/wrappers'
import { createPinia } from 'pinia'

// 👉 Pinia 인스턴스 생성
export default store(() => {
  const pinia = createPinia()

  return pinia
})
