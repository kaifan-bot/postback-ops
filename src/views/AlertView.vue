<template>
  <div class="page" v-loading="pageLoading">
    <div class="page-head">
      <div>
        <h1 class="page-title">预警</h1>
        <p class="page-hint">{{ hint }}</p>
      </div>
    </div>

    <div class="stat-row">
      <div class="stat-card">
        <div class="stat-label">已配置的推广</div>
        <div class="stat-value">{{ promotions.length }}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">发送失败</div>
        <div class="stat-value danger">{{ failAlerts.length }}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">缺少 offer_id</div>
        <div class="stat-value danger">{{ missingOfferIdAlerts.length }}</div>
      </div>
    </div>

    <div class="panel">
      <h2 class="panel-title">已配置的推广</h2>
      <p class="page-hint">只有这里启用中的推广，对应 channel_user 的转化才会发给 TikTok。其他 channel_user 的 PB 只入库，不发送。</p>
      <el-table :data="promotions" stripe empty-text="还没有配置推广">
        <el-table-column prop="channelUser" label="channel_user" min-width="140" />
        <el-table-column prop="offerId" label="offer_id" min-width="120" />
        <el-table-column label="最终广告主" min-width="140">
          <template #default="{ row }">{{ optionLabel(options.finalAdvertisers, row.finalAdvertiser) }}</template>
        </el-table-column>
        <el-table-column label="推广平台" min-width="140">
          <template #default="{ row }">{{ optionLabel(options.trafficTypes, row.trafficType) }}</template>
        </el-table-column>
        <el-table-column label="状态" min-width="140">
          <template #default="{ row }">
            <el-tag :type="statusTagType(row.status)" effect="plain">{{ optionLabel(options.promotionStatuses, row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="tiktokEventSourceId" label="pixel" min-width="140" />
        <el-table-column label="操作" min-width="140">
          <template #default="{ row }">
            <el-button type="primary" link @click="goPromotion(row.channelUser)">查看推广</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div class="panel">
      <h2 class="panel-title">缺少 offer_id 的推广</h2>
      <p class="page-hint">这些推广记录还没有 Involve 的 offer_id。补上之后，方便核对这条推广对应哪个 offer。</p>
      <el-table :data="missingOfferIdAlerts" stripe empty-text="已配置的推广都有 offer_id">
        <el-table-column prop="channelUser" label="channel_user" min-width="140" />
        <el-table-column label="推广平台" min-width="140">
          <template #default="{ row }">{{ optionLabel(options.trafficTypes, row.trafficType) }}</template>
        </el-table-column>
        <el-table-column label="状态" min-width="140">
          <template #default="{ row }">
            <el-tag :type="statusTagType(row.status)" effect="plain">{{ optionLabel(options.promotionStatuses, row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="hint" label="说明" min-width="220" show-overflow-tooltip />
        <el-table-column label="操作" min-width="140">
          <template #default="{ row }">
            <el-button type="primary" link @click="goPromotion(row.channelUser)">去补 offer_id</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div class="panel">
      <h2 class="panel-title">发送失败</h2>
      <p class="page-hint">这些 PB 应该发给 TikTok，但没有发出去。点进去可以按失败原因筛选具体记录。</p>
      <el-table :data="failAlerts" stripe empty-text="最近没有发送失败的 PB">
        <el-table-column label="失败原因" min-width="160">
          <template #default="{ row }">
            <el-tag type="danger" effect="plain">{{ optionLabel(options.syncFailReasons, row.syncFailReason) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="failedConversionCount" label="失败条数" min-width="160" />
        <el-table-column prop="hint" label="说明" min-width="160" show-overflow-tooltip />
        <el-table-column label="操作" min-width="160">
          <template #default="{ row }">
            <el-button type="primary" link @click="goFailed(row.syncFailReason)">查看 PB</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { fetchAlerts, fetchOptions, fetchPromotions } from '../api/admin'
import { optionLabel, statusTagType } from '../utils/labels'

const router = useRouter()
const hint = ref('大多数 PB 不是 TikTok Ads 推广，只入库不发送。这里只看已配置的推广和发送失败。')
const promotions = ref([])
const failAlerts = ref([])
const missingOfferIdAlerts = ref([])
const pageLoading = ref(true)
const options = ref({
  finalAdvertisers: [],
  trafficTypes: [],
  promotionStatuses: [],
  syncFailReasons: []
})

onMounted(async () => {
  pageLoading.value = true
  try {
    options.value = await fetchOptions()
    promotions.value = await fetchPromotions()
    const alerts = await fetchAlerts()
    failAlerts.value = alerts.syncFailAlerts || []
    missingOfferIdAlerts.value = alerts.promotionMissingOfferIdAlerts || []
    if (alerts.hint) {
      hint.value = alerts.hint
    }
  } finally {
    pageLoading.value = false
  }
})

function goPromotion(channelUser) {
  router.push({ path: '/promotions', query: { channelUser } })
}

function goFailed(syncFailReason) {
  router.push({ path: '/conversions', query: { syncStatus: 'failed', syncFailReason } })
}
</script>

<style scoped>
.page {
  min-height: 360px;
}

.panel .page-hint {
  margin-bottom: 16px;
}
</style>
