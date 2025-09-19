<script setup lang="ts">

import {ref} from 'vue';
import {useRouter} from "vue-router";

const router = useRouter();
const searchText = ref('');
const activeIds = ref([]);
const activeIndex = ref(0);
const originTagList = [{
  text: '性别',
  children: [
    {text: '男', id: '男'},
    {text: '女', id: '女'},
  ],
}, {
  text: '方向',
  children: [
    {text: 'Java', id: 'Java'},
    {text: 'C++', id: 'C++'},
    {text: 'Go', id: 'Go'},
    {text: '前端', id: '前端'},
  ],
}, {
  text: '正在学',
  children: [
    {text: 'Spring', id: 'Spring'},
  ],
}, {
  text: '目标',
  children: [
    {text: '考研', id: '考研'},
    {text: '春招', id: '春招'},
    {text: '秋招', id: '秋招'},
    {text: '社招', id: '社招'},
    {text: '考公', id: '考公'},
    {text: '竞赛（蓝桥杯）', id: '竞赛（蓝桥杯）'},
    {text: '转行', id: '转行'},
    {text: '跳槽', id: '跳槽'},
  ],
}, {
  text: '段位',
  children: [
    {text: '初级', id: '初级'},
    {text: '中级', id: '中级'},
    {text: '高级', id: '高级'},
    {text: '王者', id: '王者'},
  ],
}, {
  text: '身份',
  children: [
    {text: '小学', id: '小学'},
    {text: '初中', id: '初中'},
    {text: '高中', id: '高中'},
    {text: '大一', id: '大一'},
    {text: '大二', id: '大二'},
    {text: '大三', id: '大三'},
    {text: '大四', id: '大四'},
    {text: '学生', id: '学生'},
    {text: '待业', id: '待业'},
    {text: '已就业', id: '已就业'},
    {text: '研一', id: '研一'},
    {text: '研二', id: '研二'},
    {text: '研三', id: '研三'},
  ],
}, {
  text: '状态',
  children: [
    {text: '乐观', id: '乐观'},
    {text: '有点丧', id: '有点丧'},
    {text: '一般', id: '一般'},
    {text: '单身', id: '单身'},
    {text: '已婚', id: '已婚'},
    {text: '有对象', id: '有对象'},
  ],
}];
let tagList = ref(originTagList);

const onSearch = (val) => {
  tagList.value = originTagList.map(parentTag => {
    const tempChildren = [...parentTag.children];
    const tempParentTag = {...parentTag};
    tempParentTag.children = tempChildren.filter(item => item.text.includes(searchText.value))
    return tempParentTag;
  })
};

const onCancel = () => {
  searchText.value = ''; // 改为空字符串
  tagList.value = originTagList;
  activeIds.value = []; // 清空已选标签
};


const tagClose = (tag) => {
  activeIds.value = activeIds.value.filter(item => {
    return item !== tag;
  })
}

const doSearch = () => {
  // console.log(activeIds.value);
  router.push({
    path: '/userlist',
    query: {
      tags: activeIds.value,
      searchText: searchText.value
    }
  })
}
</script>

<!-- 搜索页面 -->
<template>
  <div>
    <van-search
        v-model="searchText"
        placeholder="请输入要搜索的标签"
        wrap-with-form
        show-action
        @search="onSearch"
        @cancel="onCancel"
    />
    <van-divider content-position="left">已选标签</van-divider>
    <van-space wrap style="padding: 14px;">
      <van-tag v-for="tag in activeIds" closeable size="medium" type="primary" @close="tagClose(tag)">
        {{ tag }}
      </van-tag>
    </van-space>
    <van-divider content-position="left">未选标签</van-divider>

    <van-tree-select
        v-model:active-id="activeIds"
        v-model:main-active-index="activeIndex"
        :items="tagList"
    />
  </div>
  <div style="margin-top: 16px;">
    <van-button type="primary" @click="doSearch()" block style="width: 292px; margin: 0 auto">搜 索</van-button>
  </div>

</template>

<style scoped>

</style>