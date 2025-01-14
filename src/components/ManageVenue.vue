<template>
  <q-card class="q-pa-md q-mb-lg" flat bordered>
    <q-card-section>
      <!-- 경기장 정보가 없는 경우 -->
      <q-card v-if="!venueArray || venueArray.length === 0">
        <br />
        <br />
        <br />
        <q-banner>현재 경기장 정보가 없습니다.</q-banner>
        <br />
        <br />
        <br />
      </q-card>
      <!-- 경기장 정보가 있는는 경우 -->
      <q-card v-else>
        <q-table
          :rows="venueArray"
          :columns="columns"
          separator="cell"
          row-key="venue_cd"
          v-model:pagination="pagination"
          flat
          bordered
          title="경기장 목록"
          @row-click="onRowClick"
        >
          <template v-slot:body-cell-actions="props">
            <div class="btn-container">
              <q-btn
                dense
                size="sm"
                color="grey-3"
                text-color="black"
                label="첨부보기"
                @click="downloadFile(props.row)"
              />
              <q-btn
                dense
                size="sm"
                color="primary"
                label="수정"
                @click="openDialog('update', props.row)"
              />
              <q-btn
                dense
                size="sm"
                color="warning"
                text-color="black"
                label="삭제"
                @click="openDialog('delete', props.row)"
              />
            </div>
          </template>
        </q-table>
      </q-card>
      <!-- 버튼: 경기장 추가, 엑셀 저장, PDF 저장 -->
      <q-btn
        @click="openDialog('insert')"
        label="신규 경기장 추가"
        color="primary"
        class="q-mt-md"
      />&nbsp;&nbsp;
      <q-btn
        @click="handleSaveToExcel"
        label="Excel로 저장"
        class="q-mt-md"
        color="secondary"
      />&nbsp;&nbsp;
      <q-btn
        @click="handleSaveToPdf"
        label="PDF로 저장"
        class="q-mt-md"
        color="secondary"
      />&nbsp;&nbsp;
    </q-card-section>
  </q-card>

  <!-- 메시지 표시 -->
  <q-banner v-if="message" type="info" class="q-mt-md">{{ message }}</q-banner>
  <!-- <div v-bind="$attrs"></div> -->
  <!-- 다이얼로그 -->
  <q-dialog v-model="dialogVisible" persistent>
    <q-card style="min-width: 400px">
      <q-card-section>
        <div class="text-h6">
          {{ dialogTitle }}
        </div>
      </q-card-section>
      <q-card-section>
        <q-form>
          <q-input
            v-model="venueData.venueCd"
            label="경기장 코드(숫자 3자리)"
            :disable="dialogMode !== 'insert'"
            maxlength="3"
            class="q-mb-md"
          />
          <q-input
            v-model="venueData.venueName"
            label="경기장 이름"
            :disable="dialogMode === 'delete'"
            class="q-mb-md"
          />
          <q-input
            v-model="venueData.venuePlaceInfo"
            label="경기장 위치 정보"
            :disable="dialogMode === 'delete'"
            class="q-mb-md"
          />
          <q-input
            v-model="venueData.venueGeneralInfo"
            label="경기장 일반 정보"
            :disable="dialogMode === 'delete'"
            class="q-mb-md"
          />
          <!-- 업로드 파일 선택을 위해 input tag사용함 -->
          <div class="columnflex-container" v-if="dialogMode !== 'delete'">
            <p>업로드 파일 선택</p>
            <input id="fileInput" type="file" @change="onFileSelected" class="col-12 col-md-6" />
          </div>
          <q-input
            v-model="venueData.venueImageFileName"
            label="화일명(수정 가능 합니다.)"
            :disable="dialogMode === 'delete'"
            class="q-mb-md"
          />
        </q-form>
      </q-card-section>
      <!-- 다이얼로그 버튼: 취소, 확인 -->
      <q-card-actions align="right">
        <q-btn flat label="취소" color="negative" @click="closeDialog" />&nbsp;&nbsp;
        <q-btn flat label="확인" color="primary" @click="handleDialogSubmit" />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import customFetch from '../utils/customFetch'
import { Dialog } from 'quasar'
import * as XLSX from 'xlsx'
import jsPDF from 'jspdf'
import 'jspdf-autotable'
import batangFont from '../assets/fonts/Batang-01.ttf'
import { APIs } from '../utils/APIs'
import { getSessionContext } from '../utils/sessionFunctions'
import { messageCommon } from '../utils/messageCommon'
import { navigate } from '../utils/navigate'

// 라우터
const router = useRouter()

//세션 관련 변수
const sessionContext = getSessionContext()
// const localSessionData = fetchSessionData(sessionContext, ['telno'])

// 메시지 및 다이얼로그 상태 관리
const message = ref('')
const dialogVisible = ref(false)
const dialogMode = ref('') // "insert", "update", "delete"
let newFileSelected = false //새로운 upload화일 선택 여부
let oldFileName = '' // 업로드 실패 시 기존 파일명 유지용 변수

//경기장 데이터 배열
const venueArray = ref([])

//선택된 데이터
const venueData = ref({
  venueCd: '',
  venueName: '',
  venuePlaceInfo: '',
  venueGeneralInfo: '',
  venueImage: '',
  venueImageFileName: '',
})

// 테이블 컬럼 정의
const columns = [
  {
    name: 'venue_cd',
    align: 'left',
    label: '경기장 코드',
    field: 'venue_cd',
    sortable: true,
  },
  {
    name: 'venue_name',
    align: 'left',
    label: '경기장 이름',
    field: 'venue_name',
    sortable: true,
  },
  {
    name: 'venue_place_info',
    align: 'left',
    label: '위치 정보',
    field: 'venue_place_info',
  },
  {
    name: 'venue_general_info',
    align: 'left',
    label: '일반 정보',
    field: 'venue_general_info',
  },
  {
    name: 'venue_img_file',
    align: 'left',
    label: '첨부 화일 정보',
    field: 'venue_img_file',
  },
  {
    name: 'actions',
    align: 'left',
    label: '작업',
    field: 'actions',
    sortable: false,
  },
]

// 테이블 페이지네이션
const pagination = ref({ page: 1, rowsPerPage: 10 })

// 다이얼로그 제목
const dialogTitle = computed(() => {
  switch (dialogMode.value) {
    case 'insert':
      return `경기장 추가`
    case 'update':
      return '경기장 수정'
    case 'delete':
      return '경기장 삭제'
    default:
      return ''
  }
})

// 다이얼로그 열기
const openDialog = (mode, row = null) => {
  dialogMode.value = mode
  dialogVisible.value = true

  if (mode === 'update' || mode === 'delete') {
    setNewVenueData(row)
  } else {
    resetForm()
  }
}

// 다이얼로그 닫기
const closeDialog = () => {
  dialogVisible.value = false
  resetForm()
}

// 행 클릭 이벤트 - 현재 action은 없고 console에 logging만
const onRowClick = (event) => {
  console.log('Row clicked:', event.data)
}

// 다이얼로그 확인 버튼 처리
const handleDialogSubmit = async () => {
  //입력,수정인 경우에는 입력값 validate
  if (dialogMode.value !== 'delete' && !validateInput()) return

  // 새로운 이미지 화일이 선택된 경우 upload
  if ((dialogMode.value === 'insert' || dialogMode.value === 'update') && newFileSelected) {
    await uploadFile()
    newFileSelected = false
  }

  try {
    let apiUrl

    // API URL 설정
    if (dialogMode.value === 'insert') {
      apiUrl = APIs.ADD_VENUE
    } else if (dialogMode.value === 'update') {
      apiUrl = APIs.UPDATE_VENUE
    } else if (dialogMode.value === 'delete') {
      apiUrl = APIs.DELETE_VENUE
    }

    // API 요청 실행
    const response = await customFetch(apiUrl, {
      method: 'POST',
      body: JSON.stringify(venueData.value), // venueData를 JSON으로 직렬화
    })
    // 성공 상태 처리
    const responseData = await response.json()
    message.value = responseData.message // 서버 응답 메시지 설정
    fetchVenues() // 목록 갱신

    closeDialog() // 다이얼로그 닫기
  } catch (error) {
    closeDialog() // 다이얼로그 닫기
    handleError(error) // 에러 처리
  }
}

//화일 다운로드
const downloadFile = async (venue) => {
  const fileName = venue.venue_img_file
  if (!fileName) {
    message.value = '첨부화일이 없습니다.'
    return
  }

  try {
    const url = `${APIs.DOWNLOAD_VENUE_IMAGE}?fileName=${encodeURIComponent(fileName)}` // URL에 쿼리스트링 추가
    const response = await customFetch(url, {
      method: 'GET',
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    // Blob 데이터 생성
    const blob = await response.blob() // 응답 데이터를 Blob으로 변환
    const blobUrl = window.URL.createObjectURL(blob) // Blob URL 생성

    // 다운로드 링크 생성 및 트리거
    const link = document.createElement('a')
    link.href = blobUrl
    link.setAttribute('download', fileName) // 파일 이름 설정
    document.body.appendChild(link)
    link.click()
    link.remove() // 링크 제거

    // Blob URL 해제
    window.URL.revokeObjectURL(blobUrl)
  } catch (error) {
    handleError(error) // 에러 처리
  }
}

// 화일 upload
const uploadFile = async () => {
  // FormData 객체 생성
  const formData = new FormData()

  // 파일과 추가 데이터를 FormData에 설정
  if (venueData.value.file && venueData.value.venueImageFileName) {
    formData.append('file', venueData.value.file, venueData.value.venueImageFileName) // 파일 추가
  } else {
    alert('파일 또는 파일명이 누락되었습니다.')
    return
  }

  // FormData가 올바르게 구성되었는지 확인
  console.log('FormData 구성 확인:', formData.get('file'), formData.get('venueId'))
  try {
    await customFetch(APIs.UPLOAD_MATCHINFO, {
      method: 'POST',
      // Content-Type 헤더는 formData 사용 시 자동으로 설정되므로 추가하지 않음
      body: formData, // formData 객체
    })

    // 업로드 성공 시 다이얼로그 표시
    Dialog.create({
      title: '알림',
      message: `첨부화일이 업로드되었습니다.`,
      ok: {
        label: '확인',
        color: 'primary',
      },
      persistent: true,
    })
  } catch (error) {
    // 업로드 실패 시 에러 메시지 처리
    const errorMessage = `파일 업로드에 실패했습니다. ${error.data?.message || ''}`

    Dialog.create({
      title: '알림',
      message: errorMessage,
      ok: {
        label: '확인',
        color: 'primary',
      },
      persistent: true,
    })

    // 파일명을 기존 값으로 복원
    venueData.value.venueImageFileName = oldFileName
    console.error('file upload error : ', error)
  }
}

// 엑셀로 저장하는 함수
const handleSaveToExcel = () => {
  // 1. 데이터를 SheetJS의 JSON 형식으로 변환
  const data = venueArray.value.map((row) => ({
    '경기장 코드': row.venue_cd,
    '경기장 명': row.venue_name,
    '위치 정보': row.venue_place_info,
    '일반 정보': row.venue_general_info,
    '첨부 화일': row.venue_img_file,
  }))

  // 2. 워크시트 생성
  const worksheet = XLSX.utils.json_to_sheet(data)

  // 3. 워크북 생성
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, '경기장 정보')

  // 4. Excel 파일 저장
  XLSX.writeFile(workbook, '경기장_정보.xlsx')
}

// PDF로 저장하는 함수
const handleSaveToPdf = async () => {
  try {
    // Base64로 폰트 파일을 로드하고 인코딩
    const encodeFontToBase64 = async (fontPath) => {
      const response = await fetch(fontPath)
      const fontData = await response.arrayBuffer()
      return btoa(
        new Uint8Array(fontData).reduce((data, byte) => data + String.fromCharCode(byte), ''),
      )
    }

    // TTF 파일 경로를 Base64로 인코딩
    const batangFontBase64 = await encodeFontToBase64('/src/assets/fonts/Batang-01.ttf')

    console.log('batangFont 데이터 크기:', batangFontBase64 ? batangFontBase64.length : '로드 실패')

    // jsPDF 인스턴스 생성
    const doc = new jsPDF()

    // 사용자 정의 폰트 추가
    doc.addFileToVFS('Batang-01.ttf', batangFont)
    doc.addFont('Batang-01.ttf', 'Batang', 'normal')
    doc.setFont('Batang')

    // PDF 제목
    doc.text('경기장 정보', 10, 10)

    // 테이블 컬럼명
    const tableColumns = ['경기장 코드', '경기장 명', '위치 정보', '일반 정보', '첨부화일']

    //테이블 행 데이터 준비
    const tableRows =
      venueArray.value && venueArray.value.length > 0
        ? venueArray.value.map((row) => [
            row.venue_cd || 'N/A',
            row.venue_name || 'N/A',
            row.venue_place_info || 'N/A',
            row.venue_general_info || 'N/A',
            row.venue_img_file || 'N/A',
          ])
        : [['데이터 없음', '', '', '']]

    // 테이블 생성
    doc.autoTable({
      head: [tableColumns],
      body: tableRows,
      startY: 20,
      theme: 'striped',
      styles: { font: 'batangFontBase64', fontSize: 10, cellPadding: 5 },
      headStyles: { fillColor: [100, 100, 255] },
      alternateRowStyles: { fillColor: [240, 240, 240] },
    })

    // PDF 저장
    doc.save('경기장_정보.pdf')
  } catch (error) {
    console.error('Error generating PDF:', error)
  }
}

// 경기장 데이터 전체 가져오기
const fetchVenues = async () => {
  try {
    const response = await customFetch(APIs.GET_ALL_VENUES, {
      method: 'GET',
    })

    // 응답 데이터 처리
    venueArray.value = await response.json()
  } catch (error) {
    handleError(error)
  }
}

//파일 선택 후 파일명을 검증하고 newFileSelected flag set
const onFileSelected = (event) => {
  const file = event.target.files ? event.target.files[0] : null

  if (file.name === venueData.value.venueImageFileName) {
    alert('새로운 Upload화일은 기존 화일명과 달라야 합니다.')
    // fileInput.value = ''
    venueData.value.venueImageFileName = ''
    newFileSelected = false
    return
  }
  if (file) {
    newFileSelected = true
    venueData.value.file = file
    venueData.value.venueImageFileName = file.name
  }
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

// Diaglog에 데이터 설정
const setNewVenueData = (venue) => {
  venueData.value = {
    venueCd: venue.venue_cd,
    venueName: venue.venue_name,
    venuePlaceInfo: venue.venue_place_info,
    venueGeneralInfo: venue.venue_general_info,
    venueImageFileName: venue.venue_img_file,
  }
  oldFileName = venue.venue_img_file
}

// 입력값 검증
const validateInput = () => {
  const { venueCd, venueName } = venueData.value
  const codePattern = /^\d{3}$/ // 정규식: 세 자리 숫자
  if (!venueCd || !codePattern.test(venueCd)) {
    alert('경기장코드는 세 자리 숫자로 입력해 주세요.')
    return false
  }
  if (!venueName) {
    alert('경기장명을 입력해 주세요.')
    return false
  }
  return true
}

// 입력 폼 초기화
const resetForm = () => {
  venueData.value = {
    venueCd: '',
    venueName: '',
    venuePlaceInfo: '',
    venueGeneralInfo: '',
    venueImageFileName: '',
  }
}

// 초기 데이터 로드
onMounted(() => {
  fetchVenues()
})
</script>

<style scoped>
.q-table-style td {
  vertical-align: middle; /* 테이블 셀 콘텐츠의 수직 중앙 정렬 */
  height: 100%; /* 셀의 높이 설정 */
}
.btn-container {
  display: flex; /* Flexbox 사용 */
  align-items: center; /* 수직 가운데 정렬 */
  justify-content: start; /* 필요에 따라 start, center, or end */
  gap: 8px; /* 버튼 사이 간격 */
  height: 100%; /* 부모 요소의 높이에 맞춤 */
}
</style>
