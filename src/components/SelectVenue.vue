<template>
  <q-page>
    <q-card v-if="!venueArray || venueArray.length === 0">
      <br />
      <br />
      <q-banner>현재 경기장 정보가 없습니다.</q-banner>
      <br />
      <br />
    </q-card>

    <q-card v-if="venueArray && venueArray.length > 0" class="columnflex-container">
      <h6>경기장을 선택하세요.</h6>
      <q-list>
        <q-item v-for="(venue, index) in venueArray" :key="venue.venue_cd" class="q-mb-md">
          <q-card @click="handleSelectVenue(index)" class="full-width">
            <q-card-section>
              <div class="text-h6">{{ venue.venue_name }}</div>
            </q-card-section>
            <!-- q-img사용시 이미지가 안떠  img tag사용 -->
            <img
              :src="getImageUrl(venue.venue_img_file)"
              :alt="venue.venue_name"
              class="venue-image"
              @click="handleSelectVenue(index)"
              ratio="16/9"
            />
          </q-card>
        </q-item>
      </q-list>
    </q-card>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import customFetch from '../utils/customFetch'
import { navigate } from '../utils/navigate'
import { getSessionContext, saveSessionData } from '../utils/sessionFunctions'
import { Dialog } from 'quasar'
import { APIs } from '../utils/APIs'
import { messageCommon } from '../utils/messageCommon'

const router = useRouter()

// 세션 관련 변수
const sessionContext = getSessionContext()

// 입력 및 상태 관련 변수
const venueArray = ref([])
const selectedVenueCd = ref('')
const message = ref('')

// 서버에서 경기장 데이터를 가져오는 함수
const fetchVenues = async () => {
  try {
    const response = await customFetch(APIs.GET_ALL_VENUES, {
      method: 'GET',
    })
    venueArray.value = response // 데이터 설정
  } catch (error) {
    handleError(error) // 에러 처리
    return // 함수 종료
  }
}

// 이미지 URL 생성 함수
const getImageUrl = (fileName) => {
  const url = new URL(`../bidserver/src/main/resources/images/uploads/${fileName}`, import.meta.url)
    .href
  return url
}

// 경기장 선택 처리
const handleSelectVenue = (index) => {
  const venue = venueArray.value[index]
  selectedVenueCd.value = venue.venue_cd
  saveSessionData(sessionContext, {
    venueCd: selectedVenueCd.value,
  })
  navigate(router, sessionContext, 'manageVenue')
}

const handleError = (error) => {
  // 네트워크 오류
  if (error.message === '네트워크 오류 발생') {
    message.value = messageCommon.ERR_NETWORK
    return
  }
  // 권한 오류 처리 (401 또는 403)
  if (error.status === 403 || error.status === 401) {
    Dialog.create({
      title: '오류',
      message: '세션이 만료되었거나 권한이 없습니다. \n다시 로그인해 주세요.',
      ok: {
        label: '확인',
        color: 'primary',
      },
      persistent: true,
    })
    navigate(router, sessionContext, 'login') // 로그인 화면으로 이동
  } else {
    // 서버에서 응답한 오류 표시
    if (error.data) {
      message.value = error.data.message || messageCommon.ERR_ETC // 서버 메시지 설정 없는 경우 일반 오류 메시지 설정정
    } else {
      message.value = messageCommon.ERR_ETC // 일반 오류 메시지 설정
    }
  }
}

// 컴포넌트가 마운트될 때 실행
onMounted(async () => {
  fetchVenues()
})
</script>

<style scoped>
.venue-image {
  display: block;
  width: 100%;
  height: auto;
}
</style>
