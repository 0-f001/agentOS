
// 定义用户登录/注册模块相关接口

import request from "@/utils/request.js";

// 手机号 + 验证码 登录/注册
export function loginByPhone(data) {
    // TODO: 接口名待定，先占位
  return request({
    url: '/auth/login/phone',
    method: 'post',
    data,
  })
}

// 账号密码 登录
export function loginByPassword(data) {
  // TODO: 接口名待定，先占位
  return request({
    url: '/auth/login/password',
    method: 'post',
    data,
  })
}

// 发送短信验证码
export function sendSmsCode(data) {
  // TODO: 接口名待定，先占位
  return request({
    url: '/auth/sms/send',
    method: 'post',
    data,
  })
}