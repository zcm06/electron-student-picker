<script setup>
import { ref, computed, onMounted } from 'vue'
import { Notification } from 'animal-island-vue'

// ---------- 状态 ----------
const classes = ref([])
const selectedClass = ref('')
const students = ref([]) // [{ id, name }]
const loading = ref(false)
const studentLoading = ref(false)

// 搜索
const searchKeyword = ref('')
const filteredStudents = computed(() => {
  const kw = searchKeyword.value.trim()
  if (!kw) return students.value
  return students.value.filter(s => s.name.includes(kw))
})

// 选中行
const selectedIds = ref([])

// 添加班级对话框
const addClassVisible = ref(false)
const newClassName = ref('')

// 添加学生对话框
const addStudentVisible = ref(false)
const newStudentName = ref('')

// ---------- 数据加载 ----------
async function loadClasses() {
  loading.value = true
  try {
    classes.value = await window.api.listClasses()
    if (classes.value.length > 0 && !selectedClass.value) {
      selectedClass.value = classes.value[0]
    } else if (classes.value.length === 0) {
      selectedClass.value = ''
      students.value = []
    } else if (!classes.value.includes(selectedClass.value)) {
      selectedClass.value = classes.value[0]
    }
    if (selectedClass.value) {
      await loadStudents()
    }
  } finally {
    loading.value = false
  }
}

async function loadStudents() {
  if (!selectedClass.value) {
    students.value = []
    return
  }
  studentLoading.value = true
  try {
    students.value = await window.api.listStudentsDetail(selectedClass.value)
    selectedIds.value = []
  } finally {
    studentLoading.value = false
  }
}

function onClassSelect(cls) {
  selectedClass.value = cls
  selectedIds.value = []
  loadStudents()
}

// ---------- 添加班级 ----------
function openAddClass() {
  newClassName.value = ''
  addClassVisible.value = true
}

async function submitAddClass() {
  const cls = newClassName.value.trim()
  if (!cls) {
    Notification.warning({ message: '请输入班级名称' })
    return
  }
  if (classes.value.includes(cls)) {
    Notification.warning({ message: '该班级已存在' })
    return
  }
  const ok = await window.api.addStudent('(占位)', cls)
  if (ok) {
    await loadClasses()
    selectedClass.value = cls
    await loadStudents()
    const placeholder = students.value.find((s) => s.name === '(占位)')
    if (placeholder) {
      await window.api.deleteStudent(placeholder.id)
      await loadStudents()
    }
    addClassVisible.value = false
    Notification.success({ message: `班级「${cls}」已创建` })
  }
}

// ---------- 删除班级 ----------
async function deleteClass(cls) {
  try {
    await window.api.clearClass(cls)
    await loadClasses()
    Notification.success({ message: `班级「${cls}」已删除` })
  } catch {
    // handled by API
  }
}

// ---------- 添加学生 ----------
function openAddStudent() {
  newStudentName.value = ''
  addStudentVisible.value = true
}

async function submitAddStudent() {
  const name = newStudentName.value.trim()
  if (!name) {
    Notification.warning({ message: '请输入学生姓名' })
    return
  }
  const ok = await window.api.addStudent(name, selectedClass.value)
  if (ok) {
    await loadStudents()
    addStudentVisible.value = false
    Notification.success({ message: '学生已添加' })
  } else {
    Notification.warning({ message: '该学生已在该班级中' })
  }
}

// ---------- 删除学生 ----------
async function deleteStudent(id, name) {
  try {
    await window.api.deleteStudent(id)
    await loadStudents()
    selectedIds.value = selectedIds.value.filter((i) => i !== id)
    Notification.success({ message: '已删除' })
  } catch {
    // handled
  }
}

// ---------- 批量删除 ----------
async function deleteSelected() {
  if (selectedIds.value.length === 0) {
    Notification.info({ message: '请先勾选学生' })
    return
  }
  try {
    const ok = confirm(`确定删除选中的 ${selectedIds.value.length} 名学生吗？`)
    if (!ok) return
    const count = await window.api.deleteStudents(selectedIds.value)
    selectedIds.value = []
    await loadStudents()
    Notification.success({ message: `已删除 ${count} 名学生` })
  } catch {
    // handled
  }
}

// ---------- Table 列定义 ----------
const columns = [
  {
    title: '选择',
    dataIndex: 'selection',
    width: 50,
    align: 'center',
  },
  {
    title: 'ID',
    dataIndex: 'id',
    width: 60,
    align: 'center',
  },
  {
    title: '姓名',
    dataIndex: 'name',
    minWidth: 160,
  },
  {
    title: '操作',
    dataIndex: 'action',
    width: 100,
    align: 'center',
  },
]

// ---------- 生命周期 ----------
onMounted(loadClasses)
</script>

<template>
  <div class="admin-page">
    <!-- 顶部导航 -->
    <div class="admin-header">
      <h2 class="admin-title">后台管理</h2>
      <Button type="primary" @click="$router.push('/')">返回抽取</Button>
    </div>

    <div class="admin-body">
      <!-- 左侧：班级列表 -->
      <Card color="brown" class="admin-sidebar">
        <template #default>
          <div class="sidebar-header">
            <span class="sidebar-title">班级列表</span>
            <Button size="small" type="primary" @click="openAddClass">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
                <path d="M12 5v14M5 12h14" stroke-linecap="round"/>
              </svg>
            </Button>
          </div>

          <div class="sidebar-list">
            <div
              v-for="c in classes"
              :key="c"
              class="class-item"
              :class="{ active: c === selectedClass }"
              @click="onClassSelect(c)"
            >
              <span class="class-name">{{ c }}</span>
              <Button
                size="small"
                danger
                type="primary"
                class="class-del-btn"
                @click.stop="deleteClass(c)"
              >
                删除
              </Button>
            </div>

            <div v-if="classes.length === 0" class="sidebar-empty">[ 暂无班级 ]</div>
          </div>
        </template>
      </Card>

      <!-- 右侧：学生列表 -->
      <Card color="brown" class="admin-main">
        <template #default>
          <div v-if="!selectedClass" class="admin-empty">
            <span>请选择一个班级</span>
          </div>

          <template v-else>
            <div class="main-toolbar">
              <span class="main-title">[ {{ selectedClass }} — 学生列表 ]</span>
              <div class="main-search">
                <Input
                  :model-value="searchKeyword"
                  @update:model-value="searchKeyword = $event"
                  placeholder="搜索姓名"
                  size="small"
                  style="width: 140px;"
                />
              </div>
              <div class="main-actions">
                <Button
                size="small"
                type="primary"
                danger
                :disabled="selectedIds.length === 0"
                @click="deleteSelected"
              >
                删除 ×{{ selectedIds.length }}
              </Button>
                <Button size="small" type="primary" @click="openAddStudent">
                  ADD
                </Button>
              </div>
            </div>

            <div class="table-wrap">
              <Table
                :columns="columns"
                :data-source="filteredStudents"
                row-key="id"
                :loading="studentLoading"
                empty-text="暂无学生"
              >
                <template #cell-selection="{ record }">
                  <Checkbox
                    v-model="selectedIds"
                    :options="[{ label: '', value: record.id }]"
                    size="small"
                  />
                </template>
                <template #cell-action="{ record }">
                  <Button danger type="primary" size="small" @click="deleteStudent(record.id, record.name)">
                  删除
                </Button>
                </template>
              </Table>
            </div>

            <div class="main-footer">
              总计：{{ filteredStudents.length }} 名学生
            </div>
          </template>
        </template>
      </Card>
    </div>

    <!-- 添加班级对话框 -->
    <Modal
      :open="addClassVisible"
      @update:open="addClassVisible = $event"
      title="添加班级"
      :width="380"
      :typewriter="false"
    >
      <div>
        <div style="margin-bottom: 16px;">
          <div class="modal-label">班级名称</div>
          <Input
            :model-value="newClassName"
            @update:model-value="newClassName = $event"
            placeholder="班级名称"
          />
        </div>
      </div>
      <template #footer>
        <div style="display: flex; gap: 12px; justify-content: flex-end;">
          <Button type="default" @click="addClassVisible = false">取消</Button>
          <Button type="primary" @click="submitAddClass">添加</Button>
        </div>
      </template>
    </Modal>

    <!-- 添加学生对话框 -->
    <Modal
      :open="addStudentVisible"
      @update:open="addStudentVisible = $event"
      title="添加学生"
      :width="380"
      :typewriter="false"
    >
      <div>
        <p class="modal-class-info">&gt; 班级：{{ selectedClass }}</p>
        <Input
          :model-value="newStudentName"
          @update:model-value="newStudentName = $event"
          placeholder="学生姓名"
        />
      </div>
      <template #footer>
        <div style="display: flex; gap: 12px; justify-content: flex-end;">
          <Button type="default" @click="addStudentVisible = false">取消</Button>
          <Button type="primary" @click="submitAddStudent">添加</Button>
        </div>
      </template>
    </Modal>
  </div>
</template>

<style scoped>
.admin-page {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 24px 32px;
  gap: 20px;
  min-height: 0;
}

.admin-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.admin-title {
  margin: 0;
  font-size: 18px;
  font-weight: 800;
  letter-spacing: 2px;
}

.admin-body {
  flex: 1;
  display: flex;
  gap: 20px;
  min-height: 0;
}

.admin-sidebar {
  width: 240px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding: 0;
}

.admin-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding: 0;
}

.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
}

.sidebar-title {
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 1px;
}

.sidebar-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px 4px 8px 8px;
}

.class-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
  padding: 10px 4px 10px 14px;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  margin-bottom: 2px;
}

.class-item.active {
  font-weight: 700;
}

.class-name {
  font-size: 14px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  transition: color 0.15s;
}

.class-del-btn {
  opacity: 0;
  transition: all 0.2s;
  flex-shrink: 0;
}

.class-item:hover .class-del-btn {
  opacity: 1;
}

.sidebar-empty {
  padding: 24px;
  text-align: center;
  font-size: 14px;
}

.admin-empty {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.main-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 20px 10px;
  flex-shrink: 0;
}

.main-title {
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 1px;
}

.main-search {
  margin-left: 12px;
  flex-shrink: 0;
}

.main-actions {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
}

.table-wrap {
  flex: 1;
  overflow: auto;
  padding: 0 20px;
}

.main-footer {
  padding: 12px 20px 10px;
  font-size: 12px;
  letter-spacing: 1px;
  flex-shrink: 0;
  display: flex;
  justify-content: flex-end;
}

.modal-label {
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 6px;
}

.modal-class-info {
  margin-bottom: 8px;
  font-weight: 600;
}
</style>