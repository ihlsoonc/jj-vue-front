<template>
  <q-header elevated>
    <q-toolbar>
      <!-- 햄버거 버튼 -->
      <q-btn flat round dense icon="menu" @click="toggleDrawer" />
      <q-toolbar-title>
        선수 선발 및 훈련 관리 시스템
        <!-- 로그인된 경우 사용자 이름 표시 -->
        <span
          v-if="username && username.trim() !== ''"
          style="font-size: 14px; display: inline-block; margin-left: 8px"
          >- {{ username }}님</span
        >
      </q-toolbar-title>
      <q-btn-group spread>
        <q-btn flat round dense icon="home" @click="handleClickAction('home')" />
        <q-btn
          flat
          round
          dense
          label="로그인"
          v-if="!isLoggedIn"
          style="min-width: 80px; white-space: nowrap"
          @click="handleClickAction('login')"
        />
        <q-btn
          flat
          round
          dense
          label="로그아웃"
          icon="logout"
          style="min-width: 100px; white-space: nowrap"
          @click="handleClickAction('logout')"
          v-if="isLoggedIn"
        />
      </q-btn-group>
    </q-toolbar>
  </q-header>

  <!-- 사이드 메뉴 -->
  <q-drawer v-model="leftDrawerOpen" show-if-above :width="200" :breakpoint="500" bordered>
    <q-tree
      :nodes="menuTree"
      node-key="id"
      @update:selected="handleTreeClick"
      selected="selectedNode"
      v-model:expanded="expandedNodes"
      :expandable="true"
    />
  </q-drawer>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'

const props = defineProps({
  isLoggedIn: {
    type: Boolean,
    required: true,
  },
  hasSelectedMatch: {
    type: Boolean,
    default: false,
  },
  username: {
    type: String,
    default: null, // 기본값 설정
  },
})

const emit = defineEmits(['link-action'])
const leftDrawerOpen = ref(true) // 사이드 메뉴 열림 및 닫힘 flag
const isUnmounted = ref(false) // 언마운트 상태를 추적
const expandedNodes = ref([]) // 확장된 노드 상태를 관리, quasar기본 icon으로 tree를 expand/close할 수 있으나, 하위노드가 있는 메뉴자체를 click해도 expand/close되게 관리

// 컴포넌트 언마운트 상태 관리
onMounted(() => {
  isUnmounted.value = false // 마운트 시 초기화
})

//사이드 메뉴 구조 및 id(이후 routing에 이용하는) 정의
const menuTree = ref([
  {
    id: 'selectionAndAthleteManagement',
    label: '선발 및 선수 관리',
    children: [
      // { id: 'selectionAnnouncement', label: '선발공고', disabled: !props.isLoggedIn },
      { id: 'manageVenue', label: '선발공고', disabled: !props.isLoggedIn },
      // { id: 'selectionAnnouncementDetails', label: '선발공고 상세', disabled: !props.isLoggedIn },
      { id: 'manageVenueAgGrid', label: '선발공고 상세', disabled: !props.isLoggedIn },
      {
        id: 'nationalTeamApplicants',
        label: '국가대표 선발 신청자 명단 조회',
        disabled: !props.isLoggedIn,
      },
      {
        id: 'nationalTeamApplicantsDetails',
        label: '국가대표 선발 신청자 명단 상세',
        disabled: !props.isLoggedIn,
      },
      {
        id: 'nationalTeamApplicationStatus',
        label: '국가대표 선발 신청 현황',
        disabled: !props.isLoggedIn,
      },
      { id: 'selectionResults', label: '선발전 결과', disabled: !props.isLoggedIn },
      { id: 'selectionResultsDetails', label: '선발전 결과 상세', disabled: !props.isLoggedIn },
      { id: 'evaluationOfSelection', label: '선수/지도자 선발 평가', disabled: !props.isLoggedIn },
      {
        id: 'evaluationOfSelectionDetails',
        label: '선수/지도자 선발 평가 상세',
        disabled: !props.isLoggedIn,
      },
      {
        id: 'affiliateSportsCommittee',
        label: '가맹단체 전문체육위원회',
        disabled: !props.isLoggedIn,
      },
      {
        id: 'finalSelectionStatus',
        label: '최종 선수/지도자선발 현황',
        disabled: !props.isLoggedIn,
      },
      {
        id: 'nationalTeamPerformanceRanking',
        label: '국가대표 선수성적 및 국제랭킹',
        disabled: !props.isLoggedIn,
      },
      {
        id: 'nationalTeamPerformanceRankingDetails',
        label: '국가대표 선수성적 및 국제랭킹 상세',
        disabled: !props.isLoggedIn,
      },
      { id: 'excellentAthleteEvaluation', label: '우수선수 평가', disabled: !props.isLoggedIn },
      {
        id: 'excellentAthleteEvaluationDetails',
        label: '우수선수 평가 상세',
        disabled: !props.isLoggedIn,
      },
      {
        id: 'finalExcellentAthletesStatus',
        label: '최종 우수선수 현황 조회',
        disabled: !props.isLoggedIn,
      },
    ],
  },
  {
    id: 'traningManagement',
    label: '훈련 관리',
    children: [
      { id: 'trainingPlanStatus', label: '훈련계획서 등록현황', disabled: !props.isLoggedIn },
      { id: 'trainingPlanDetails', label: '훈련계획서 등록현황 상세', disabled: !props.isLoggedIn },
      { id: 'trainingReportStatus', label: '훈련보고서 등록현황', disabled: !props.isLoggedIn },
      {
        id: 'trainingReportDetails',
        label: '훈련보고서 등록현황 상세',
        disabled: !props.isLoggedIn,
      },
      { id: 'trainingResults', label: '트레이닝 결과 현황', disabled: !props.isLoggedIn },
      {
        id: 'trainingResultsDetails',
        label: '트레이닝 결과 현황 상세',
        disabled: !props.isLoggedIn,
      },
      { id: 'externalTrainingStatus', label: '촌외 훈련신청 현황', disabled: !props.isLoggedIn },
      {
        id: 'externalTrainingDetails',
        label: '촌외 훈련신청 현황 상세',
        disabled: !props.isLoggedIn,
      },
      {
        id: 'externalTrainingApproval',
        label: '촌외 훈련신청 승인대상',
        disabled: !props.isLoggedIn,
      },
      {
        id: 'externalTrainingApprovalDetails',
        label: '촌외 훈련신청 승인대상 상세',
        disabled: !props.isLoggedIn,
      },
      { id: 'externalTrainingOngoing', label: '촌외 훈련 현황', disabled: !props.isLoggedIn },
    ],
  },
  {
    id: 'statisticsManagement',
    label: '통계 관리',
    children: [
      { id: 'applicationBySport', label: '종목별 신청 통계', disabled: !props.isLoggedIn },
      { id: 'applicationByRegion', label: '지역별 신청 통계', disabled: !props.isLoggedIn },
      {
        id: 'applicationByDisabilityType',
        label: '장애유형별 신청 통계',
        disabled: !props.isLoggedIn,
      },
      { id: 'trainingInVillage', label: '촌내 훈련 통계', disabled: !props.isLoggedIn },
      { id: 'trainingOutOfVillage', label: '촌외 훈련 통계', disabled: !props.isLoggedIn },
      { id: 'trainingBySport', label: '종목별 훈련 통계', disabled: !props.isLoggedIn },
    ],
  },
  {
    id: 'userManagement',
    label: '사용자 관리',
    children: [
      { id: 'updateUser', label: '사용자 정보 수정', disabled: !props.isLoggedIn },
      { id: 'changePassword', label: '비밀번호 변경 및 재설정', disabled: !props.isLoggedIn },
      { id: 'registerUser', label: '사용자 등록', disabled: false },
    ],
  },
])

// 로그인 등으로 menu 상태가 변한 경우 각 트리 상태 Update
const updateMenuTree = () => {
  menuTree.value.forEach((node) => {
    if (node.children) {
      node.children.forEach((child) => {
        // 사용자 등록 메뉴는 항상 활성화
        if (child.id === 'registerUser') {
          child.disabled = false
        } else {
          child.disabled = !props.isLoggedIn // 로그인 상태에 따라 disabled 설정
        }
      })
    }
  })
}

// 메뉴 클릭 이벤트 핸들러
const handleTreeClick = (selectedNode) => {
  // 선택된 노드가 배열인지 확인 (다중 선택 가능성)
  const nodeId = Array.isArray(selectedNode) ? selectedNode[0] : selectedNode

  // 노드 검색 (최상위 노드인지 확인하기 위해)
  const findNodeById = (nodes, id) => {
    for (const node of nodes) {
      if (node.id === id) {
        return node
      }
      if (node.children) {
        const found = findNodeById(node.children, id)
        if (found) return found
      }
    }
    return null
  }

  const clickedNode = findNodeById(menuTree.value, nodeId)

  if (clickedNode && clickedNode.children) {
    // 최상위 노드이거나 하위 노드가 있는 경우 -> 왼쪽 메뉴 토글 동작
    const isExpanded = expandedNodes.value.includes(nodeId)
    if (isExpanded) {
      // 이미 열려 있다면 닫음
      expandedNodes.value = expandedNodes.value.filter((id) => id !== nodeId)
    } else {
      // 닫혀 있다면 열음
      expandedNodes.value.push(nodeId)
    }
  } else {
    // 하위 노드가 없는 경우 -> handleClickAction 실행
    handleClickAction(nodeId)
  }
}

// 클릭 액션 실행
const handleClickAction = async (action) => {
  if (isUnmounted.value) {
    console.log('---------------------------component unmounted')
    return // 언마운트 상태 확인
  }

  emit('link-action', action)
}

// 왼쪽 메뉴를 show를 on/off toggle
const toggleDrawer = () => {
  leftDrawerOpen.value = !leftDrawerOpen.value
}

// watch를 사용하여 props 변화를 Tree에 반영(로그인 상태에 따른 menu enable, diable, login사용자 이름 표시 등)
watch(
  () => props.isLoggedIn,
  () => {
    updateMenuTree()
  },
  { immediate: true },
)
</script>

<style scoped>
/* Quasar 기본 스타일 활용 */
</style>
