import { boot } from 'quasar/wrappers'
import { useApi } from '../components/core/lib/useApi/index.js'
import { useCommonStore } from 'piniaStores/common'

const apiEndPoint = process.env.API_END_POINT

export default boot(async ({ app, router, store }) => {
  const commonStore = useCommonStore(store)

  // useFetch 인스턴스 생성 후 app, store 에 각각 추가
  const { useFetch } = useApi(`${apiEndPoint}`, commonStore, router)
  store.use(() => ({
    useFetch,
  }))
  app.provide('useFetch', useFetch)
})
