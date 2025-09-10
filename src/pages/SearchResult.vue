<script setup lang="ts">


import {useRoute} from "vue-router";
import {ref} from "vue";

const route = useRoute();

const searchValue = ref({
  tags: route.query.tags,
  searchText: route.query.searchText
})
console.log('submit', route.query.tags);
</script>

<template>
  <van-swipe-cell>
    <van-card
        num="2"
        price="2.00"
        desc="描述信息"
        title="商品标题"
        class="goods-card"
        thumb="https://fastly.jsdelivr.net/npm/@vant/assets/cat.jpeg"
    />
    <template #right>
      <van-button square text="删除" type="danger" class="delete-button" />
    </template>
  </van-swipe-cell>

</template>

<style scoped>

.goods-card {
  margin: 10px;
  background-color: rgba(139,139,139,0.6);
  border-radius: 10px;
}

.delete-button {
  height: 100%;
}
</style>