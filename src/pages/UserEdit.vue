<script setup lang="ts">
import {useRoute} from "vue-router";
import {ref} from "vue";

const route = useRoute();
const onSubmit = (values) => {
  console.log('submit', values);
};

const editUser = ref({
  key: (route.query.key as string) || '',
  keyName: (route.query.keyName as string) || '',
  currentValue: (route.query.currentValue as string) || '',
})

</script>

<template>
  <van-form @submit="onSubmit">
    <van-cell-group inset>
      <van-field
          v-model="editUser.currentValue"
          :name="editUser.key"
          :label="editUser.keyName"
          :placeholder="`请输入${editUser.keyName}`"
      />
    </van-cell-group>
    <div style="margin: 16px;">
      <van-button round block type="primary" native-type="submit">
        提交
      </van-button>
    </div>
  </van-form>

</template>

<style scoped>

</style>