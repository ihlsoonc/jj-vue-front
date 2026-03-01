<template>
  <q-page class="page-wrap">
    <div class="page-title-box">
      <h2 class="page-title">내 사용자 정보</h2>
    </div>

    <q-card>
      <q-card-section>
        <div class="row items-center q-gutter-sm">
          <q-btn class="custom-btn bd-blue" label="새로고침" @click="loadMe" />
          <q-btn class="custom-btn bd-grey" label="로그인으로" @click="goLogin" />
        </div>
      </q-card-section>

      <q-separator />

      <q-card-section>
        <q-banner v-if="message" class="q-mb-md" dense>{{ message }}</q-banner>

        <div v-if="loading" class="q-pa-md"><q-spinner /> 불러오는 중...</div>

        <div v-else-if="me">
          <!-- 읽기 전용 표시 -->
          <q-input :model-value="me.sub" label="sub" outlined readonly class="q-mb-md" />
          <q-input :model-value="rolesText" label="roles" outlined readonly class="q-mb-md" />
          <q-input :model-value="me.name" label="name" outlined readonly class="q-mb-md" />
          <q-input :model-value="me.mobile" label="mobile" outlined readonly class="q-mb-md" />
          <q-input
            :model-value="me.preferred_username"
            label="preferred_username"
            outlined
            readonly
            class="q-mb-md"
          />
          <q-input :model-value="me.email" label="email" outlined readonly class="q-mb-md" />
          <q-input :model-value="me.username" label="username" outlined readonly class="q-mb-md" />

          <!-- 원본 JSON도 보고 싶으면 -->
          <q-expansion-item icon="code" label="원본 JSON 보기" class="q-mt-md">
            <pre style="white-space: pre-wrap; word-break: break-word">{{ prettyMe }}</pre>
          </q-expansion-item>
        </div>

        <div v-else>사용자 정보를 불러오지 못했습니다.</div>
      </q-card-section>
    </q-card>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'

// ✅ Quasar에서는 보통 src alias가 안전합니다(상대경로 꼬임 방지)
import { APIs } from 'src/components/user/userAPIs'
import { customFetch } from 'src/components/common/customFetch'
import { customFetchErrorHandler } from 'src/components/common/customFetchErrorHandler'
import { getSessionContext } from 'src/components/common/sessionFunctions'
import { navigate } from 'src/components/common/navigate'

const router = useRouter()
const sessionContext = getSessionContext()

const loading = ref(false)
const message = ref('')
const me = ref(null)

// ✅ roles 표시용 (문자열/배열 모두 대응)
const rolesText = computed(() => {
  const v = me.value?.roles
  if (!v) return ''
  if (Array.isArray(v)) return v.join(',')
  return String(v)
})

// ✅ JSON pretty 출력
const prettyMe = computed(() => {
  return me.value ? JSON.stringify(me.value, null, 2) : ''
})

// ✅ 내 정보 조회
const loadMe = async () => {
  loading.value = true
  message.value = ''
  me.value = null

  try {
    const response = await customFetch(APIs.ME, { method: 'GET' })

    // ✅ 401/403이면 로그인으로
    if (response.status === 401 || response.status === 403) {
      message.value = '세션이 만료되었거나 권한이 없습니다. 다시 로그인해 주세요.'
      navigate(router, sessionContext, 'login')
      return
    }

    // ✅ 200이 아닌 다른 에러도 메시지 처리
    if (!response.ok) {
      message.value = `사용자 정보 조회 실패 (status=${response.status})`
      return
    }

    const data = await response.json()

    // ✅ 서버 응답 키명이 다르면 여기만 수정
    me.value = {
      sub: data.sub,
      roles: data.roles,
      name: data.name,
      mobile: data.mobile,
      preferred_username: data.preferred_username,
      email: data.email,
      username: data.username,
    }

    message.value = '사용자 정보를 불러왔습니다.'
  } catch (error) {
    customFetchErrorHandler(error, message)
  } finally {
    loading.value = false
  }
}

const goLogin = () => {
  navigate(router, sessionContext, 'login')
}

onMounted(() => {
  loadMe()
})
</script>

<style scoped></style>
