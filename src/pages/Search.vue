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
    {text: '男', id: '0'},
    {text: '女', id: '1'},
  ],
}, {
  text: '年级',
  children: [
    {text: '大一', id: '大一'},
    {text: '大二', id: '大二'},
    {text: '大三', id: '大三'},
    {text: '大四', id: '大四'},
    {text: '大五', id: '大五'},
    {text: '大六', id: '大六'},
  ],
},
];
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