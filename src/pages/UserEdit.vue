<script setup lang="ts">
import {useRoute} from "vue-router";
import {ref} from "vue";
import myAxios from "../plugins/MyAxios.ts";
import {showToast} from "vant";

const route = useRoute();
const editUser = ref({
  key: (route.query.key as string) || '',
  keyName: (route.query.keyName as string) || '',
  currentValue: (route.query.currentValue as string) || '',
})
const onSubmit = async () => {
  const res = await myAxios("/user/current");
  const currentUserId = res.data?.data?.id;
  const reponse = await myAxios.post("/user/update",{
    // 动态语法，根据key的名称，变量名也随之变化
    id: currentUserId,
    [editUser.value.key]:editUser.value.currentValue,
  })
  if (reponse.data?.data === true) {
    showToast({
      message:'修改成功！',
      icon:'success'
    })
  } else {
    showToast({
      message: reponse.data?.data?.message,
      icon:'warning'
    })
  }
};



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