<template>
  <!-- 트리 메뉴 -->
  <q-tree
    :nodes="menuTree"
    node-key="id"
    @update:selected="handleTreeClick"
    selected="selectedNode"
    v-model:expanded="expandedNodes"
    :expandable="true"
    class="custom-tree"
  >
  </q-tree>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'

const props = defineProps({
  isLoggedIn: {
    type: Boolean,
    required: true,
  },
})

const emit = defineEmits(['link-action'])

// 항상 활성화할 노드 ID 목록
const enabledAlwaysNodeids = ['registerUser']

// 초기에 expand되어 표시될 노드 ID 목록
const initialExpandedNodeids = ['menuNavigation']

const isUnmounted = ref(false) // 언마운트 상태를 추적
const expandedNodes = ref([]) // 확장된 노드 상태를 관리, 기본 icon으로 tree를 expand/close할 수 있으나, 하위노드가 있는 메뉴이름 자체를 click해도 expand/close되게 관리

// 컴포넌트가 unMount되었는지 확인
onMounted(() => {
  isUnmounted.value = false // 마운트 시 초기화
  expandedNodes.value = [...initialExpandedNodeids] //초기에 expand될 메뉴 들
})

// 메뉴 트리 데이터: 각 노드는 id, label, 하위 노드(children)로 구성
// 로그인 상태에 따라 disabled 여부를 설정
// id는 routes.js의 이름을 기술함.
// 다른 서버의 업무로 이동하는 경우 "project-xxxxxx" 업무 약자를 기술.
const menuTree = ref([
  {
    id: 'menuNavigation',
    label: '메뉴 이동',
    children: [{ id: 'project-bizmain', label: '업무 시스템 홈', disabled: !props.isLoggedIn }],
  },
  {
    id: 'userManagement',
    label: '사용자 관리',
    children: [
      { id: 'viewUser', label: '내 정보 조회', disabled: !props.isLoggedIn },
      { id: 'updateUser', label: '사용자 정보 수정', disabled: !props.isLoggedIn },
      { id: 'changePassword', label: '비밀번호 변경 및 재설정', disabled: !props.isLoggedIn },
      { id: 'registerUser', label: '사용자 등록', disabled: false },
    ],
  },
])

// 로그인 상태 변화에 따라 메뉴 항목의 활성화 상태를 업데이트
const updateMenuTree = () => {
  menuTree.value.forEach((node) => {
    if (node.children) {
      node.children.forEach((child) => {
        if (enabledAlwaysNodeids instanceof Set) {
          child.disabled = !enabledAlwaysNodeids.has(child.id) && !props.isLoggedIn
        } else if (Array.isArray(enabledAlwaysNodeids)) {
          child.disabled = !enabledAlwaysNodeids.includes(child.id) && !props.isLoggedIn
        } else {
          console.error('Invalid type for enabledAlwaysNodeids:', enabledAlwaysNodeids)
        }
      })
    } else {
      console.warn('node.children is undefined or not an array:', node.children)
    }
  })
}

// 트리 메뉴 클릭 이벤트 핸들러
// 1. 하위 노드가 있는 경우: 해당 노드를 확장 또는 축소
// 2. 하위 노드가 없는 경우: 메뉴 액션 실행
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
    // 하위 노드가 없는 경우
    handleClickAction(nodeId)
  }
}

// 선택된 메뉴 액션을 실행
// 컴포넌트가 언마운트된 상태에서는 동작하지 않음.
const handleClickAction = async (action) => {
  if (isUnmounted.value) {
    return // 언마운트 상태 확인
  }
  emit('link-action', action)
}

// 로그인 상태 변화 감지
// props.isLoggedIn이 변경되면 메뉴 트리 enable/disable 업데이트
watch(
  () => props.isLoggedIn,
  () => {
    updateMenuTree()
  },
  { immediate: true },
)
</script>

<style scoped></style>
