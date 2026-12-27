<template>
  <div class="page">
    <div class="page-head">
      <div>
        <h1 class="page-title">联盟密钥</h1>
        <p class="page-hint">对接联盟平台 Involve 的第一步是创建密钥。渠道和状态只能从选项里选。</p>
      </div>
      <el-button type="primary" @click="dialogVisible = true">新建联盟密钥</el-button>
    </div>

    <div class="panel" v-loading="listLoading">
    <el-table :data="clients" stripe empty-text="还没有联盟密钥">
      <el-table-column prop="id" label="ID" min-width="140" />
      <el-table-column prop="accessKeyMasked" label="access_key" min-width="140" />
      <el-table-column label="渠道" min-width="140">
        <template #default="{ row }">{{ optionLabel(options.apiClientChannels, row.channel) }}</template>
      </el-table-column>
      <el-table-column label="状态" min-width="140">
        <template #default="{ row }">
          <el-tag :type="statusTagType(row.status)" effect="plain">{{ optionLabel(options.apiClientStatuses, row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="最近使用" min-width="170">
        <template #default="{ row }">{{ formatTime(row.lastUsedAt) }}</template>
      </el-table-column>
      <el-table-column label="创建时间" min-width="170">
        <template #default="{ row }">{{ formatTime(row.createdAt) }}</template>
      </el-table-column>
      <el-table-column label="操作" min-width="180">
        <template #default="{ row }">
          <el-button type="primary" link :loading="detailLoading && detailClientId === row.id" @click="openDetail(row)">查看</el-button>
          <el-button v-if="row.status === 'active'" type="danger" link :loading="statusChangingId === row.id" @click="changeStatus(row, 'disabled')">停用</el-button>
          <el-button v-else type="primary" link :loading="statusChangingId === row.id" @click="changeStatus(row, 'active')">启用</el-button>
        </template>
      </el-table-column>
    </el-table>
    </div>

    <el-dialog v-model="dialogVisible" title="新建联盟密钥" width="520px">
      <el-form label-width="90px">
        <el-form-item label="渠道">
          <el-select v-model="channel" style="width: 100%">
            <el-option v-for="item in options.apiClientChannels" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
          <div class="field-hint">{{ optionHint(options.apiClientChannels, channel) }}</div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submit">创建</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="createdVisible" title="请立即复制" width="760px">
      <p>{{ created.hint }}</p>
      <p>access_key</p>
      <div class="copy-box">{{ created.accessKey }}</div>
      <p>Involve PB 地址</p>
      <div class="copy-box">{{ created.postbackUrl }}</div>
      <template #footer>
        <el-button @click="copyValue(created.accessKey, '已复制 access_key')">复制 key</el-button>
        <el-button type="primary" @click="copyValue(created.postbackUrl, '已复制 PB 地址')">复制 PB 地址</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="detailVisible" title="联盟密钥详情" width="760px">
      <div v-loading="detailLoading" class="detail-body">
      <p>{{ detail.hint }}</p>
      <p>access_key</p>
      <div class="copy-box">{{ detail.accessKey }}</div>
      <p>Involve PB 地址</p>
      <div class="copy-box">{{ detail.postbackUrl }}</div>
      </div>
      <template #footer>
        <el-button @click="copyValue(detail.accessKey, '已复制 access_key')">复制 key</el-button>
        <el-button type="primary" @click="copyValue(detail.postbackUrl, '已复制 PB 地址')">复制 PB 地址</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { createApiClient, fetchApiClient, fetchApiClients, fetchOptions, updateApiClientStatus } from '../api/admin'
import { copyText, formatTime, optionHint, optionLabel, statusTagType } from '../utils/labels'

const options = ref({
  apiClientChannels: [],
  apiClientStatuses: []
})
const clients = ref([])
const listLoading = ref(true)
const dialogVisible = ref(false)
const createdVisible = ref(false)
const saving = ref(false)
const channel = ref('involve_postback')
const created = ref({})
const detailVisible = ref(false)
const detailLoading = ref(false)
const detailClientId = ref(null)
const statusChangingId = ref(null)
const detail = ref({})

onMounted(async () => {
  listLoading.value = true
  try {
    options.value = await fetchOptions()
    await reload()
  } finally {
    listLoading.value = false
  }
})

async function reload() {
  listLoading.value = true
  try {
    clients.value = await fetchApiClients()
  } finally {
    listLoading.value = false
  }
}

async function submit() {
  saving.value = true
  try {
    created.value = await createApiClient(channel.value)
    dialogVisible.value = false
    createdVisible.value = true
    await reload()
  } finally {
    saving.value = false
  }
}

async function openDetail(row) {
  detailVisible.value = true
  detail.value = {}
  detailClientId.value = row.id
  detailLoading.value = true
  try {
    detail.value = await fetchApiClient(row.id)
  } finally {
    detailLoading.value = false
    detailClientId.value = null
  }
}

async function changeStatus(row, status) {
  const action = status === 'disabled' ? '停用' : '启用'
  await ElMessageBox.confirm(`确认${action}这个联盟密钥？`, '确认操作')
  statusChangingId.value = row.id
  try {
    const result = await updateApiClientStatus(row.id, status)
    ElMessage.success(result.hint || `已${action}`)
    await reload()
  } finally {
    statusChangingId.value = null
  }
}

async function copyValue(value, message) {
  await copyText(value)
  ElMessage.success(message)
}
</script>

<style scoped>
.detail-body {
  min-height: 180px;
}
</style>

