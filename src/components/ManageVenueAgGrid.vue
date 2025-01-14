<template>
  <q-page class="common-container">
    <q-card class="q-pa-md q-mb-lg" flat bordered>
      <q-card-section>
        <q-card v-if="!venueArray || venueArray.length === 0">
          <br />
          <br />
          <br />
          <q-banner>현재 경기장 정보가 없습니다.</q-banner>
          <br />
          <br />
          <br />
        </q-card>
        <q-card v-else>
          <!-- Ag-Grid 사용 -->
          <ag-grid-vue
            class="ag-theme-alpine"
            :rowData="venueArray"
            :columnDefs="columnDefs"
            :gridOptions="gridOptions"
            style="width: 100%; height: 350px"
            @grid-ready="onGridReady"
            @rowClicked="onRowClick"
            @cellClicked="onCellClicked"
          ></ag-grid-vue>
        </q-card>
        <!-- 신규 경기장 추가 -->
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
        <q-btn @click="handleSaveToPdf" label="PDF로 저장" class="q-mt-md" color="secondary" />
      </q-card-section>
    </q-card>
    <q-banner v-if="message" type="info" class="q-mt-md">{{ message }}</q-banner>
    <!-- 다이얼로그 컴포넌트는 기존 로직 유지 -->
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
              label="화일명"
              :disable="dialogMode === 'delete'"
              class="q-mb-md"
            />
          </q-form>
        </q-card-section>
        <q-card-actions align="right">
          <q-btn flat label="취소" color="negative" @click="closeDialog" />&nbsp;&nbsp;
          <q-btn flat label="확인" color="primary" @click="handleDialogSubmit" />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import customFetch from '../utils/customFetch'
import { Dialog } from 'quasar'
import { AgGridVue } from 'ag-grid-vue3'
import 'ag-grid-community/styles/ag-grid.css' // ag-grid 기본 스타일
import 'ag-grid-community/styles/ag-theme-alpine.css' // ag-grid 테마
// import { ClientSideRowModelModule } from '@ag-grid-community/client-side-row-model'
import jsPDF from 'jspdf'
import 'jspdf-autotable'
import batangFont from '../assets/fonts/Batang-01.ttf'
import { APIs } from '../utils/APIs'
import { getSessionContext } from '../utils/sessionFunctions'
import { messageCommon } from '../utils/messageCommon'
import { navigate } from '../utils/navigate'

const router = useRouter()

//세션 관련 변수
const sessionContext = getSessionContext()

//ag gid데이터터
const gridApi = ref(null)

// 입력 및 상태 관련 변수
const message = ref('')
const dialogVisible = ref(false)
const dialogMode = ref('') // "insert", "update", "delete"
let newFileSelected = false //새로운 upload화일 선택 여부
let oldFileName = '' //화일size초과 등 화일upload실패시 새로선택한 화일명 대신 기존 파일이름을 유지하는 용도.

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

// Ag-Grid 컬럼 정의
const columnDefs = [
  { headerName: '경기장 코드', field: 'venue_cd', sortable: true, filter: true },
  { headerName: '경기장 이름', field: 'venue_name', sortable: true, filter: true },
  { headerName: '위치 정보', field: 'venue_place_info', sortable: true, filter: true },
  { headerName: '일반 정보', field: 'venue_general_info', sortable: true, filter: true },
  { headerName: '첨부 화일 정보', field: 'venue_img_file', sortable: true, filter: true },
  {
    headerName: '첨부',
    field: 'download',
    cellRenderer: (params) =>
      `<button class="btn-download" data-id="${params.data.venue_cd}">보기</button>`,
    flex: 1,
    sortable: false,
  },
  {
    headerName: '수정',
    field: 'edit',
    cellRenderer: (params) =>
      `<button class="btn-edit" data-id="${params.data.venue_cd}">수정</button>`,
    flex: 1,
    sortable: false,
  },
  {
    headerName: '삭제',
    field: 'delete',
    cellRenderer: (params) =>
      `<button class="btn-delete" data-id="${params.data.venue_cd}">삭제</button>`,
    flex: 1,
    sortable: false,
  },
]

// ag-grid 옵션
const gridOptions = {
  defaultColDef: {
    resizable: true, // 열 크기 조정 가능
  },
  pagination: true, // 페이지네이션 활성화
  paginationPageSize: 10, // 페이지당 행 수
  paginationPageSizeSelector: [10, 20, 50, 100],
  rowHeight: 40, // 행 높이 설정
  selection: {
    mode: 'single', // 행 선택 모드 (single 또는 multiple)
  },
}

// Ag-Grid 초기화
const onGridReady = (params) => {
  gridApi.value = params.api
  params.api.sizeColumnsToFit()
}

//Dialog 타이틀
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

// 버튼 클릭 이벤트 처리(첨부보기, 수정, 삭제)
const onCellClicked = (params) => {
  const target = params.event.target // 클릭한 요소

  if (target.classList.contains('btn-edit')) {
    openDialog('update', params.data) // 수정 모드
  } else if (target.classList.contains('btn-delete')) {
    openDialog('delete', params.data) // 삭제 모드
  } else if (target.classList.contains('btn-download')) {
    downloadFile(params.data) // 다운로드
  }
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
    // 공통 옵션 정의
    const options = {
      method: 'POST',
      body: JSON.stringify(venueData.value), // venueData를 JSON으로 직렬화
    }

    // API URL 설정
    let apiUrl
    if (dialogMode.value === 'insert') {
      apiUrl = APIs.ADD_VENUE
    } else if (dialogMode.value === 'update') {
      apiUrl = APIs.UPDATE_VENUE
    } else if (dialogMode.value === 'delete') {
      apiUrl = APIs.DELETE_VENUE
    }

    // API 요청 실행
    const response = await customFetch(apiUrl, options)
    const responseData = await response // 응답을 JSON으로 변환
    message.value = responseData.message
    fetchVenues()
    closeDialog()
  } catch (error) {
    closeDialog()
    handleError(error)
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
    const response = await customFetch(APIs.DOWNLOAD_VENUE_IMAGE, {
      method: 'GET',
      query: {
        fileName,
      },
    })

    // Blob 데이터 생성
    const blob = await response.blob() // 응답 데이터를 Blob으로 변환
    const url = window.URL.createObjectURL(blob)

    // 다운로드 링크 생성 및 트리거
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', fileName) // 파일 이름 설정
    document.body.appendChild(link)
    link.click()
    link.remove() // 링크 제거
    window.URL.revokeObjectURL(url) // Blob URL 해제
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
    // 서버로 파일 업로드
    // await customFetch(APIs.UPLOAD_MATCHINFO, {
    //   method: 'POST',
    //   // Content-Type 헤더는 formData 사용 시 자동으로 설정되므로 추가하지 않음
    //   body: formData, // formData 객체
    // })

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

// csv로 저장하는 함수
const handleSaveToExcel = () => {
  gridApi.value.exportDataAsCsv({
    fileName: 'data.csv', // 저장할 파일 이름
    columnSeparator: ',', // CSV 구분자
  })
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
    venueArray.value = response
  } catch (error) {
    handleError(error)
  }
}

//파일 선택후 파일명을 검증하고 newFileSelected flag set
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
.ag-grid-table {
  max-width: 100%;
  height: 100%;
  overflow: auto; /* 스크롤 가능 */
  background: linear-gradient(white, #eaeaea); /* 배경색 그라데이션 */
}
.btn-container {
  display: flex; /* Flexbox 사용 */
  align-items: center; /* 수직 가운데 정렬 */
  justify-content: start; /* 필요에 따라 start, center, or end */
  gap: 8px; /* 버튼 사이 간격 */
  height: 100%; /* 부모 요소의 높이에 맞춤 */
}
.btn-edit {
  font-size: 12px; /* 글꼴 크기 */
  padding: 0 8px; /* 버튼 내부 여백 (상하 0, 좌우 8px) */
  height: 30px; /* 버튼의 높이 */
  min-width: 60px; /* 버튼의 최소 너비 */
  background-color: #f9fbfc; /* 버튼 배경색 */
  border: none; /* 버튼 테두리 제거 */
  border-radius: 4px; /* 모서리를 둥글게 */
  cursor: pointer; /* 마우스 포인터를 손가락 모양으로 변경 */
  display: inline-flex; /* 버튼 안의 텍스트 정렬 */
  align-items: center; /* 텍스트를 수직 가운데 정렬 */
  justify-content: center; /* 텍스트를 수평 가운데 정렬 */
  text-align: center; /* 텍스트 가운데 정렬 */
  box-sizing: border-box; /* 패딩과 테두리를 포함한 크기 계산 */
  line-height: 1; /* 텍스트 높이를 줄 높이에 맞춤 */
  transition: background-color 0.3s ease; /* 배경색 변화 애니메이션 */
}
</style>
