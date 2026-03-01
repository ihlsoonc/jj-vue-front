import { defineStore } from 'pinia'

// 👉 사용자 정보 등 공통적으로 필요한 정보를 pinia store에 저장
export const useCommonStore = defineStore('common', {
  state: () => ({
    profile: {}, // 사용자 정보
  }),

  actions: {
    setProfile(profile) {
      this.profile = profile
    },

    clearProfile() {
      this.profile = {}
    },
  },
})
