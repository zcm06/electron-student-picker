<script setup>
import { ref, computed, onMounted } from 'vue'
import { Notification } from 'animal-island-vue'

// ---------- 状态 ----------
const classes = ref([])
const currentClass = ref('')
const pool = ref([])
const drawn = ref([])
const animals = ['🐱', '🐶', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🦁', '🐮', '🐯', '🐨', '🐵', '🐦', '🐧', '🐔', '🐍', '🐎', '🐴', '🐑', '🐘', '🐪', '🐫', '🦙', '🦒', '🦓', '🦌', '🐁', '🐿', '🦔', '🦇', '🦝', '🦅', '🦆', '🦉', '🦈', '🐊', '🐋', '🐳', '🦛', '🦏', '🦍', '🐓', '🦃', '🦘', '🦡']
const randomAnimal = () => animals[Math.floor(Math.random() * animals.length)]

const resultText = ref('> ' + randomAnimal() + ' PICK <')
const isFinal = ref(false)
const isAnimating = ref(false)
const loading = ref(false)

// Select 选项
const classOptions = computed(() =>
  classes.value.map(c => ({ key: c, label: c }))
)

// ---------- 计算属性 ----------
const pickBtnText = computed(() => {
  if (isAnimating.value) return '抽取中...'
  if (pool.value.length === 0) return '重置抽取'
  return '开始随机点名'
})

// ---------- 数据加载 ----------
async function loadClasses() {
  loading.value = true
  try {
    classes.value = await window.api.listClasses()
    if (classes.value.length > 0) {
      currentClass.value = classes.value[0]
      await selectClass(classes.value[0])
    } else {
      currentClass.value = ''
      pool.value = []
      drawn.value = []
      resultText.value = '> ' + randomAnimal() + ' PICK <'
    }
  } finally {
    loading.value = false
  }
}

async function selectClass(cls) {
  currentClass.value = cls
  pool.value = await window.api.listStudents(cls)
  drawn.value = []
  resultText.value = '> ' + randomAnimal() + ' PICK <'
  isFinal.value = false
}

function onClassChange(cls) {
  selectClass(cls)
}

// ---------- 手动录入 ----------
const manualVisible = ref(false)
const manualClass = ref('')
const manualNames = ref('')

function openManualDialog() {
  manualClass.value = currentClass.value || ''
  manualNames.value = ''
  manualVisible.value = true
}

async function submitManual() {
  const cls = manualClass.value.trim()
  if (!cls) {
    Notification.warning({ message: '请填写班级名称' })
    return
  }
  const names = manualNames.value
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean)
  if (names.length === 0) {
    Notification.warning({ message: '请至少输入一个姓名' })
    return
  }
  const rows = names.map((name) => ({ name, class: cls }))
  const { inserted } = await window.api.importStudents(rows)
  await loadClasses()
  if (classes.value.includes(cls)) {
    currentClass.value = cls
    await selectClass(cls)
  }
  manualVisible.value = false
  Notification.success({ message: `录入完成：新增 ${inserted} 人，重复跳过 ${names.length - inserted} 人` })
}

// ---------- Excel 导入 ----------
async function importExcel() {
  const result = await window.api.pickExcel()
  if (!result) return
  if (result.error) {
    Notification.error({ message: `解析失败：${result.error}` })
    return
  }
  if (result.length === 0) {
    Notification.warning({ message: '文件中没有有效的姓名/班级数据，或列名不含"姓名""班级"' })
    return
  }
  const { inserted } = await window.api.importStudents(result)
  await loadClasses()
  if (currentClass.value) await selectClass(currentClass.value)
  Notification.success({ message: `导入完成：新增 ${inserted} 人，重复跳过 ${result.length - inserted} 人` })
}

// ---------- 点名 ----------
function startPicking() {
  if (isAnimating.value) return
  if (pool.value.length === 0) {
    if (currentClass.value) {
      isFinal.value = false
      pool.value = [...drawn.value]
      drawn.value = []
      resultText.value = '> ' + randomAnimal() + ' PICK <'
      Notification.info({ message: '已重置抽取池' })
    } else {
      Notification.warning({ message: '当前没有可抽取的学生' })
    }
    return
  }

  isAnimating.value = true
  resultText.value = ''
  isFinal.value = false

  const animationNames = Array.from({ length: 40 }, () => pool.value[Math.floor(Math.random() * pool.value.length)])
  let i = 0
  const roll = () => {
    if (i < animationNames.length) {
      resultText.value = animationNames[i]
      i++
      setTimeout(roll, 70)
    } else {
      finish()
    }
  }

  const finish = () => {
    const chosen = pool.value[Math.floor(Math.random() * pool.value.length)]
    pool.value = pool.value.filter((n) => n !== chosen)
    drawn.value.push(chosen)
    resultText.value = chosen
    isFinal.value = true
    isAnimating.value = false
  }

  setTimeout(roll, 0)
}

onMounted(loadClasses)
</script>

<template>
  <div class="page">
    <!-- 中央抽取区 -->
    <Card color="brown" class="pick-area">
      <div class="pick-result" :class="{ final: isFinal && resultText }">{{ resultText }}</div>
    </Card>

    <!-- 操作栏 -->
    <div class="toolbar">
      <Button
        type="primary"
        :loading="isAnimating"
        :disabled="loading"
        size="large"
        @click="startPicking"
      >
        {{ pickBtnText }}
      </Button>

      <span class="grow" />

      <span class="class-label">班级：</span>
      <Select
        :modelValue="currentClass"
        :options="classOptions"
        :disabled="loading || classes.length === 0"
        @update:modelValue="onClassChange"
      />

      <Button type="primary" ghost @click="importExcel">导入</Button>
      <Button type="default" @click="loadClasses">刷新</Button>
    </div>

    <!-- 已抽取名单 -->
    <Card color="brown" class="history">
      <div class="history__title">
        已抽取学生名单（共 {{ drawn.length }} 人）｜当前班级：{{ currentClass || '未选择' }}
      </div>
      <div class="history__list">
        <span v-if="drawn.length === 0" class="history-empty">暂未抽取</span>
        <span v-for="(t, idx) in drawn" :key="idx" class="history__item">
          {{ currentClass }} - {{ t }}
        </span>
      </div>
    </Card>

    <!-- 手动录入对话框 -->
    <Modal
      :open="manualVisible"
      @update:open="manualVisible = $event"
      title="手动录入"
      :width="480"
      :typewriter="false"
    >
      <div style="display: flex; flex-direction: column; gap: 16px; width: 100%;">
        <div>
          <div class="modal-label">班级名称</div>
          <Input
            :modelValue="manualClass"
            @update:modelValue="manualClass = $event"
            placeholder="例如：三年二班"
          />
        </div>
        <div>
          <div class="modal-label">学生姓名（每行一个）</div>
          <textarea
            :value="manualNames"
            @input="manualNames = $event.target.value"
            placeholder="张三&#10;李四&#10;王五"
            rows="8"
            class="modal-textarea"
          />
        </div>
      </div>
      <template #footer>
        <div style="display: flex; gap: 12px; justify-content: flex-end;">
          <Button type="default" @click="manualVisible = false">取消</Button>
          <Button type="primary" @click="submitManual">提交</Button>
        </div>
      </template>
    </Modal>
  </div>
</template>

<style scoped>
.page {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 20px 28px;
  gap: 16px;
  min-height: 0;
}

.pick-area {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.pick-result {
  font-size: 52px;
  font-weight: 800;
  user-select: none;
  text-align: center;
}

.pick-result.final {
  font-size: 68px;
  font-weight: 900;
}

.toolbar {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.toolbar .grow {
  flex: 1;
}

.class-label {
  font-weight: 600;
  letter-spacing: 0.5px;
}

.history__title {
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 10px;
  letter-spacing: 0.5px;
}

.history__list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-content: flex-start;
}

.history__item {
  padding: 4px 12px;
  font-size: 13px;
  font-weight: 500;
}

.history-empty {
  font-size: 13px;
}

.modal-label {
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 6px;
}

.modal-textarea {
  width: 100%;
  border-radius: 16px;
  padding: 12px 14px;
  font-family: Nunito, 'Noto Sans SC', sans-serif;
  font-size: 14px;
  outline: none;
  resize: vertical;
}
</style>