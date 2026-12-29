<template>
  <div class="page">
    <div class="page-head">
      <div>
        <h1 class="page-title">TikTok 推广</h1>
        <p class="page-hint">带 * 的字段保存时必须填写。推广启用后，这个 channel_user 的转化才会发给 TikTok。</p>
      </div>
      <el-button type="primary" @click="openCreate()">新增推广</el-button>
    </div>

    <div class="panel" v-loading="listLoading">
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
      <el-table-column label="token" min-width="140">
        <template #default="{ row }">
          <el-tag :type="row.tiktokAccessTokenConfigured ? 'success' : 'danger'" effect="plain">
            {{ row.tiktokAccessTokenConfigured ? '已配置' : '未配置' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" min-width="180">
        <template #default="{ row }">
          <el-button type="primary" link @click="openEdit(row)">编辑</el-button>
          <el-button type="primary" link @click="copyLandingUrl(row.tiktokLandingUrl)">复制落地页</el-button>
        </template>
      </el-table-column>
    </el-table>
    </div>

    <el-dialog v-model="dialogVisible" :title="form.channelUser && editing ? '编辑推广' : '新增推广'" width="760px">
      <p class="page-hint form-reminder">带 * 的是必填。启用时还要填写 pixel 和 token。aff_sub2、aff_sub3、aff_sub4 里必须有一个选成“我们的点击 ID”。</p>
      <el-form ref="formRef" :model="form" :rules="rules" :validate-on-rule-change="false" label-width="160px">
        <el-form-item label="channel_user" prop="channelUser">
          <el-input v-model="form.channelUser" :disabled="editing" placeholder="对应 Involve 的 aff_sub" />
          <div class="field-hint">必填。这是推广主键。Involve 回传的 aff_sub 必须和这里一致，系统才能找到这条推广。</div>
        </el-form-item>
        <el-form-item label="offer_id">
          <el-input v-model="form.offerId" placeholder="Involve 的 offer_id" />
          <div class="field-hint">建议填写。用来核对这条推广对应哪个 offer。没填会在预警里列出。</div>
        </el-form-item>
        <el-form-item label="最终广告主" prop="finalAdvertiser">
          <el-select v-model="form.finalAdvertiser" style="width: 100%" placeholder="请选择最终广告主">
            <el-option v-for="item in options.finalAdvertisers" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
          <div class="field-hint">{{ optionHint(options.finalAdvertisers, form.finalAdvertiser) || '必填。发给 TikTok 时按这家广告主组装商品字段。' }}</div>
        </el-form-item>
        <el-form-item label="推广平台" prop="trafficType">
          <el-select v-model="form.trafficType" style="width: 100%" placeholder="请选择推广平台">
            <el-option v-for="item in options.trafficTypes" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
          <div class="field-hint">{{ optionHint(options.trafficTypes, form.trafficType) || '必填。目前只能选择 TikTok Ads。' }}</div>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="form.status" style="width: 100%">
            <el-option v-for="item in options.promotionStatuses" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
          <div class="field-hint">{{ optionHint(options.promotionStatuses, form.status) }}</div>
        </el-form-item>
        <el-form-item label="Involve 落地页" prop="landingUrlTemplate">
          <el-input v-model="form.landingUrlTemplate" type="textarea" :rows="3" placeholder="粘贴 Involve 推广链接，并保留 {CLICK_ID}" />
          <div class="field-hint">必填。链接里要保留 {CLICK_ID}。保存后会生成 TikTok Ads 要填的落地页，用户点击后先到我们这里记点击，再跳到这条链接。</div>
        </el-form-item>
        <el-form-item label="aff_sub2 含义" prop="affiliateSub2Meaning">
          <el-select v-model="form.affiliateSub2Meaning" style="width: 100%">
            <el-option v-for="item in options.affiliateSubMeanings" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
          <div class="field-hint">{{ optionHint(options.affiliateSubMeanings, form.affiliateSub2Meaning) }}</div>
        </el-form-item>
        <el-form-item label="aff_sub3 含义" prop="affiliateSub3Meaning">
          <el-select v-model="form.affiliateSub3Meaning" style="width: 100%">
            <el-option v-for="item in options.affiliateSubMeanings" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
          <div class="field-hint">{{ optionHint(options.affiliateSubMeanings, form.affiliateSub3Meaning) }}</div>
        </el-form-item>
        <el-form-item label="aff_sub4 含义" prop="affiliateSub4Meaning">
          <el-select v-model="form.affiliateSub4Meaning" style="width: 100%">
            <el-option v-for="item in options.affiliateSubMeanings" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
          <div class="field-hint">{{ optionHint(options.affiliateSubMeanings, form.affiliateSub4Meaning) }}</div>
        </el-form-item>
        <el-form-item label="TikTok advertiser id">
          <el-input v-model="form.tiktokAdvertiserId" placeholder="可选" />
          <div class="field-hint">可选。只做记录，发送时不用这个字段。</div>
        </el-form-item>
        <el-form-item label="TikTok pixel" prop="tiktokEventSourceId">
          <el-input v-model="form.tiktokEventSourceId" placeholder="event_source_id" />
          <div class="field-hint">启用时必填。发送 Purchase 时用这个 pixel。</div>
        </el-form-item>
        <el-form-item label="TikTok token" prop="tiktokAccessToken">
          <el-input
            v-model="form.tiktokAccessToken"
            type="password"
            show-password
            autocomplete="new-password"
            name="promotion-tiktok-access-token"
            :readonly="tokenFieldReadonly"
            :placeholder="editing ? '不改请留空' : '这条推广自己的 Access Token'"
            @focus="tokenFieldReadonly = false"
          />
          <div class="field-hint">{{ tokenHint }}</div>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="form.remark" placeholder="可选" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submit">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="resultVisible" title="推广已保存" width="720px">
      <p>{{ saveResult.hint }}</p>
      <p>请把下面这条地址填到 TikTok Ads 落地页：</p>
      <div class="copy-box">{{ saveResult.tiktokLandingUrl }}</div>
      <template #footer>
        <el-button type="primary" @click="copyLandingUrl(saveResult.tiktokLandingUrl)">复制落地页</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { fetchOptions, fetchPromotions, savePromotion } from '../api/admin'
import { copyText, optionHint, optionLabel, statusTagType } from '../utils/labels'

const route = useRoute()
const options = ref({
  finalAdvertisers: [],
  trafficTypes: [],
  promotionStatuses: [],
  affiliateSubMeanings: []
})
const promotions = ref([])
const listLoading = ref(true)
const dialogVisible = ref(false)
const resultVisible = ref(false)
const editing = ref(false)
const saving = ref(false)
const saveResult = ref({})
const formRef = ref()
const form = reactive(emptyForm())
const tokenAlreadyConfigured = ref(false)
const tokenFieldReadonly = ref(true)

const rules = computed(() => ({
  channelUser: [{ required: true, message: '请填写 channel_user', trigger: 'blur' }],
  finalAdvertiser: [{ required: true, message: '请选择最终广告主', trigger: 'change' }],
  trafficType: [{ required: true, message: '请选择推广平台', trigger: 'change' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }],
  landingUrlTemplate: [{ required: true, message: '请填写 Involve 落地页', trigger: 'blur' }],
  affiliateSub2Meaning: [{ required: true, message: '请选择 aff_sub2 含义', trigger: 'change' }],
  affiliateSub3Meaning: [{ required: true, message: '请选择 aff_sub3 含义', trigger: 'change' }],
  affiliateSub4Meaning: [{ required: true, message: '请选择 aff_sub4 含义', trigger: 'change' }],
  tiktokEventSourceId: form.status === 'active'
    ? [{ required: true, message: '启用时必须填写 pixel', trigger: 'blur' }]
    : [],
  tiktokAccessToken: form.status === 'active' && !tokenAlreadyConfigured.value
    ? [{ required: true, message: '启用时必须填写这条推广自己的 TikTok token', trigger: 'blur' }]
    : []
}))

const tokenHint = computed(() => {
  if (form.status !== 'active') {
    return '当前是停用，可以先不填 token。改成启用后必须填写。'
  }
  if (tokenAlreadyConfigured.value) {
    return '这条推广已经有 token。留空表示继续使用原来的 token。'
  }
  return '启用时必填。每条推广用自己的 token。'
})

onMounted(async () => {
  listLoading.value = true
  try {
    options.value = await fetchOptions()
    await reload()
    if (route.query.channelUser) {
      const channelUser = String(route.query.channelUser)
      const existing = promotions.value.find((item) => item.channelUser === channelUser)
      if (existing) {
        openEdit(existing)
      } else {
        openCreate(channelUser)
      }
    }
  } finally {
    listLoading.value = false
  }
})

async function reload() {
  listLoading.value = true
  try {
    promotions.value = await fetchPromotions()
  } finally {
    listLoading.value = false
  }
}

function emptyForm() {
  return {
    channelUser: '',
    offerId: '',
    finalAdvertiser: '',
    trafficType: 'tiktok_ads',
    status: 'active',
    landingUrlTemplate: '',
    affiliateSub2Meaning: 'campaign_info',
    affiliateSub3Meaning: 'click_id',
    affiliateSub4Meaning: 'device_advertising_id',
    tiktokAdvertiserId: '',
    tiktokEventSourceId: '',
    tiktokAccessToken: '',
    remark: ''
  }
}

function openCreate(channelUser) {
  editing.value = false
  tokenAlreadyConfigured.value = false
  tokenFieldReadonly.value = true
  const presetChannelUser = typeof channelUser === 'string' ? channelUser : ''
  Object.assign(form, emptyForm(), { channelUser: presetChannelUser })
  dialogVisible.value = true
  clearFormValidate()
}

function openEdit(row) {
  editing.value = true
  tokenAlreadyConfigured.value = Boolean(row.tiktokAccessTokenConfigured)
  tokenFieldReadonly.value = true
  Object.assign(form, emptyForm(), row, { tiktokAccessToken: '' })
  dialogVisible.value = true
  clearFormValidate()
}

function clearFormValidate() {
  nextTick(() => {
    if (formRef.value) {
      formRef.value.clearValidate()
    }
  })
}

async function submit() {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) {
    return
  }
  const meanings = [form.affiliateSub2Meaning, form.affiliateSub3Meaning, form.affiliateSub4Meaning]
  if (!meanings.includes('click_id')) {
    ElMessage.warning('aff_sub2、aff_sub3、aff_sub4 里必须有一个选成“我们的点击 ID”')
    return
  }
  if (!form.landingUrlTemplate.includes('{CLICK_ID}')) {
    ElMessage.warning('落地页里要保留 {CLICK_ID}，否则回传时无法匹配点击')
    return
  }
  saving.value = true
  try {
    saveResult.value = await savePromotion({ ...form })
    dialogVisible.value = false
    resultVisible.value = true
    await reload()
  } finally {
    saving.value = false
  }
}

async function copyLandingUrl(url) {
  if (!url) {
    ElMessage.warning('还没有可复制的落地页')
    return
  }
  await copyText(url)
  ElMessage.success('已复制落地页')
}
</script>

