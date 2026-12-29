<template>
  <div class="page">
    <div class="page-head conversion-head">
      <div>
        <h1 class="page-title">PB 记录</h1>
        <p class="page-hint">这里查看已经入库的 Involve 回传。枚举筛选只能从选项里选，避免填错状态码。</p>
      </div>
      <div class="time-filters">
        <el-select v-model="filters.conversionTimeZone" placeholder="时区" style="width: 110px" @change="changeTimeZone">
          <el-option v-for="item in options.conversionTimeZones" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
        <el-date-picker v-model="filters.conversionStartDate" type="date" value-format="YYYY-MM-DD" placeholder="开始日期" style="width: 150px" />
        <el-date-picker v-model="filters.conversionEndDate" type="date" value-format="YYYY-MM-DD" placeholder="结束日期" style="width: 150px" />
        <el-button type="primary" :loading="listLoading" @click="search(1)">查询</el-button>
      </div>
    </div>

    <div class="panel">
      <div class="filter-grid">
        <el-input v-model="filters.conversionId" placeholder="conversion_id" clearable style="width: 180px" />
        <el-input v-model="filters.orderId" placeholder="order_id" clearable style="width: 180px" />
        <el-input v-model="filters.channelUser" placeholder="channel_user" clearable style="width: 160px" />
        <el-input v-model="filters.offerName" placeholder="offer 名称" clearable style="width: 160px" />
        <el-input v-model="filters.offerId" placeholder="offer_id" clearable style="width: 140px" />
        <el-select v-model="filters.involveStatus" placeholder="Involve 状态" clearable style="width: 150px">
          <el-option v-for="item in options.involveStatuses" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
        <el-select v-model="filters.syncStatus" placeholder="TikTok 回传状态" clearable style="width: 160px">
          <el-option v-for="item in options.syncStatuses" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
        <el-select v-model="filters.clickMatchStatus" placeholder="点击匹配结果" clearable style="width: 180px">
          <el-option v-for="item in options.clickMatchStatuses" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
        <el-select v-model="filters.syncSkipReason" placeholder="跳过原因" clearable style="width: 180px">
          <el-option v-for="item in options.syncSkipReasons" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
        <el-select v-model="filters.syncFailReason" placeholder="失败原因" clearable style="width: 180px">
          <el-option v-for="item in options.syncFailReasons" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </div>
    </div>

    <div class="panel" v-loading="listLoading">
    <el-table :data="conversions" stripe empty-text="没有符合条件的 PB 记录" @row-click="openDetail">
      <el-table-column prop="conversionId" label="conversion_id" min-width="120" show-overflow-tooltip />
      <el-table-column prop="orderId" label="order_id" min-width="110" show-overflow-tooltip />
      <el-table-column prop="offerName" label="offer" min-width="120" show-overflow-tooltip />
      <el-table-column prop="offerId" label="offer_id" min-width="100" show-overflow-tooltip />
      <el-table-column prop="channelUser" label="channel_user" min-width="110" show-overflow-tooltip />
      <el-table-column label="Involve 状态" min-width="100">
        <template #default="{ row }">
          <el-tag :type="statusTagType(row.status)" effect="plain">{{ optionLabel(options.involveStatuses, row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="佣金" min-width="110">
        <template #default="{ row }">{{ formatCommission(row) }}</template>
      </el-table-column>
      <el-table-column label="美元佣金" min-width="110">
        <template #default="{ row }">{{ formatUsdCommission(row) }}</template>
      </el-table-column>
      <el-table-column label="币种" min-width="80">
        <template #default="{ row }">{{ formatCurrency(row) }}</template>
      </el-table-column>
      <el-table-column label="回传状态" min-width="90">
        <template #default="{ row }">
          <el-tag :type="statusTagType(row.syncStatus)" effect="plain">{{ optionLabel(options.syncStatuses, row.syncStatus) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="失败/跳过原因" min-width="120" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.syncFailReason ? optionLabel(options.syncFailReasons, row.syncFailReason) : optionLabel(options.syncSkipReasons, row.syncSkipReason) }}
        </template>
      </el-table-column>
      <el-table-column :label="`转化时间（${filters.conversionTimeZone}）`" min-width="190">
        <template #default="{ row }">{{ formatTime(row.datetimeConversion, filters.conversionTimeZone) }}</template>
      </el-table-column>
    </el-table>

    <div class="pager">
      <div class="usd-total">
        当前筛选美元佣金合计：{{ formatUsdPayoutTotal(usdPayoutTotal) }}
        <span v-if="missingUsdPayoutCount > 0" class="usd-total-missing">另有 {{ missingUsdPayoutCount }} 条没有美元佣金，未计入合计</span>
      </div>
      <el-pagination
        background
        layout="total, prev, pager, next"
        :total="totalCount"
        :page-size="pageSize"
        :current-page="pageNumber"
        @current-change="search"
      />
    </div>
    </div>

    <el-drawer v-model="detailVisible" title="PB 详情" size="520px">
      <div v-loading="detailLoading" class="detail-body">
      <el-descriptions v-if="detail" :column="1" border>
        <el-descriptions-item label="event_id">{{ detail.eventId || '-' }}</el-descriptions-item>
        <el-descriptions-item label="conversion_id">{{ detail.conversionId }}</el-descriptions-item>
        <el-descriptions-item label="order_id">{{ detail.orderId || '-' }}</el-descriptions-item>
        <el-descriptions-item label="offer">{{ detail.offerName || '-' }} / {{ detail.offerId || '-' }}</el-descriptions-item>
        <el-descriptions-item label="Involve 状态">{{ detail.status }}</el-descriptions-item>
        <el-descriptions-item label="佣金">{{ formatCommission(detail) }}</el-descriptions-item>
        <el-descriptions-item label="美元佣金">{{ formatUsdCommission(detail) }}</el-descriptions-item>
        <el-descriptions-item label="成交额">{{ formatSaleAmount(detail) }}</el-descriptions-item>
        <el-descriptions-item label="币种">{{ detail.conversionCurrency || (detail.payoutLocal == null ? 'USD' : '-') }}</el-descriptions-item>
        <el-descriptions-item label="channel_user">{{ detail.channelUser || '-' }}</el-descriptions-item>
        <el-descriptions-item label="aff_sub">{{ detail.affiliateSub1 || '-' }}</el-descriptions-item>
        <el-descriptions-item label="aff_sub2">{{ detail.affiliateSub2 || '-' }}</el-descriptions-item>
        <el-descriptions-item label="aff_sub3">{{ detail.affiliateSub3 || '-' }}</el-descriptions-item>
        <el-descriptions-item label="aff_sub4">{{ detail.affiliateSub4 || '-' }}</el-descriptions-item>
        <el-descriptions-item label="adv_sub">{{ detail.advertiserSub1 || '-' }}</el-descriptions-item>
        <el-descriptions-item label="adv_sub2">{{ detail.advertiserSub2 || '-' }}</el-descriptions-item>
        <el-descriptions-item label="adv_sub3">{{ detail.advertiserSub3 || '-' }}</el-descriptions-item>
        <el-descriptions-item label="adv_sub4">{{ detail.advertiserSub4 || '-' }}</el-descriptions-item>
        <el-descriptions-item label="adv_sub5">{{ detail.advertiserSub5 || '-' }}</el-descriptions-item>
        <el-descriptions-item label="点击匹配">{{ optionLabel(options.clickMatchStatuses, detail.clickMatchStatus) }}</el-descriptions-item>
        <el-descriptions-item label="click_id">{{ detail.clickId || '-' }}</el-descriptions-item>
        <el-descriptions-item label="ttclid">{{ detail.tiktokClickId || '-' }}</el-descriptions-item>
        <el-descriptions-item label="回传状态">{{ optionLabel(options.syncStatuses, detail.syncStatus) }}</el-descriptions-item>
        <el-descriptions-item label="跳过原因">{{ optionLabel(options.syncSkipReasons, detail.syncSkipReason) }}</el-descriptions-item>
        <el-descriptions-item label="失败原因">{{ optionLabel(options.syncFailReasons, detail.syncFailReason) }}</el-descriptions-item>
        <el-descriptions-item label="失败说明">{{ detail.syncFailDetail || '-' }}</el-descriptions-item>
        <el-descriptions-item label="冲正 conversion_id">{{ detail.reversedByConversionId || '-' }}</el-descriptions-item>
        <el-descriptions-item :label="`转化时间（${filters.conversionTimeZone}）`">{{ formatTime(detail.datetimeConversion, filters.conversionTimeZone) }}</el-descriptions-item>
        <el-descriptions-item :label="`入库时间（${filters.conversionTimeZone}）`">{{ formatTime(detail.createdAt, filters.conversionTimeZone) }}</el-descriptions-item>
        <el-descriptions-item :label="`发送成功时间（${filters.conversionTimeZone}）`">{{ formatTime(detail.syncedAt, filters.conversionTimeZone) }}</el-descriptions-item>
      </el-descriptions>
      </div>
    </el-drawer>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import { fetchConversion, fetchConversions, fetchOptions } from '../api/admin'
import { formatTime, optionLabel, statusTagType, todayInTimeZone } from '../utils/labels'

const route = useRoute()
const options = ref({
  conversionTimeZones: [],
  involveStatuses: [],
  syncStatuses: [],
  clickMatchStatuses: [],
  syncSkipReasons: [],
  syncFailReasons: []
})
const defaultTimeZone = 'UTC+8'
const today = todayInTimeZone(defaultTimeZone)
const filters = reactive({
  conversionId: '',
  orderId: '',
  offerName: '',
  offerId: '',
  channelUser: '',
  involveStatus: '',
  syncStatus: route.query.syncStatus || '',
  clickMatchStatus: '',
  syncSkipReason: '',
  syncFailReason: route.query.syncFailReason || '',
  conversionTimeZone: defaultTimeZone,
  conversionStartDate: today,
  conversionEndDate: today
})
let previousToday = today
const conversions = ref([])
const totalCount = ref(0)
const usdPayoutTotal = ref(0)
const missingUsdPayoutCount = ref(0)
const pageNumber = ref(1)
const pageSize = 20
const listLoading = ref(true)
const detailVisible = ref(false)
const detailLoading = ref(false)
const detail = ref(null)

onMounted(async () => {
  listLoading.value = true
  try {
    options.value = await fetchOptions()
    if (!options.value.conversionTimeZones || options.value.conversionTimeZones.length === 0) {
      options.value.conversionTimeZones = [
        { value: 'UTC+8', label: 'UTC+8' },
        { value: 'UTC+0', label: 'UTC+0' }
      ]
    }
    await search(1)
  } finally {
    listLoading.value = false
  }
})

function changeTimeZone() {
  const nextToday = todayInTimeZone(filters.conversionTimeZone)
  if (filters.conversionStartDate === previousToday && filters.conversionEndDate === previousToday) {
    filters.conversionStartDate = nextToday
    filters.conversionEndDate = nextToday
  }
  previousToday = nextToday
  search(1)
}

async function search(nextPage) {
  pageNumber.value = nextPage
  listLoading.value = true
  try {
    const response = await fetchConversions({
      ...filters,
      pageNumber: pageNumber.value,
      pageSize
    })
    conversions.value = response.conversions || []
    totalCount.value = response.totalCount || 0
    usdPayoutTotal.value = response.usdPayoutTotal ?? 0
    missingUsdPayoutCount.value = response.missingUsdPayoutCount || 0
  } finally {
    listLoading.value = false
  }
}

async function openDetail(row) {
  detailVisible.value = true
  detail.value = null
  detailLoading.value = true
  try {
    detail.value = await fetchConversion(row.id)
  } finally {
    detailLoading.value = false
  }
}

function formatCurrency(row) {
  if (!row) {
    return '-'
  }
  return row.conversionCurrency || (row.payoutLocal == null ? 'USD' : '-')
}

function formatCommission(row) {
  if (!row) {
    return '-'
  }
  const amount = row.payoutLocal ?? row.usdPayout
  if (amount == null) {
    return '-'
  }
  const currency = row.conversionCurrency || (row.payoutLocal == null ? 'USD' : '')
  return currency ? `${amount} ${currency}` : String(amount)
}

function formatUsdCommission(row) {
  if (!row || row.usdPayout == null) {
    return '-'
  }
  return `${row.usdPayout} USD`
}

function formatUsdPayoutTotal(amount) {
  if (amount == null) {
    return '0 USD'
  }
  return `${amount} USD`
}

function formatSaleAmount(row) {
  if (!row) {
    return '-'
  }
  const amount = row.saleAmountLocal ?? row.usdSaleAmount
  if (amount == null) {
    return '-'
  }
  const currency = row.conversionCurrency || (row.saleAmountLocal == null ? 'USD' : '')
  return currency ? `${amount} ${currency}` : String(amount)
}
</script>

<style scoped>
.conversion-head {
  align-items: center;
  flex-wrap: wrap;
}

.time-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
  justify-content: flex-end;
  margin-left: auto;
}

.pager {
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.usd-total {
  color: var(--ops-text);
  font-weight: 600;
}

.usd-total-missing {
  margin-left: 8px;
  color: var(--ops-muted);
  font-weight: 400;
}

.el-table {
  cursor: pointer;
}

.detail-body {
  min-height: 240px;
}
</style>
