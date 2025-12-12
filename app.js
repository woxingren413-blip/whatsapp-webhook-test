// 导入Express框架
const express = require('express');
const app = express();

// 中间件：解析JSON格式的请求体（必须，否则无法读取webhook的POST数据）
app.use(express.json());

// 端口（Render会自动分配PORT环境变量，本地默认3000）
const port = process.env.PORT || 3000;
// 验证令牌（需和Meta配置一致，通过环境变量设置，避免硬编码）
const verifyToken = process.env.VERIFY_TOKEN;

// 处理GET请求：Meta验证Webhook端点时调用
app.get('/', (req, res) => {
  // 解析Meta传递的验证参数
  const { 'hub.mode': mode, 'hub.challenge': challenge, 'hub.verify_token': token } = req.query;

  // 验证逻辑：mode为subscribe且token匹配时返回challenge
  if (mode === 'subscribe' && token === verifyToken) {
    console.log('✅ WEBHOOK验证成功');
    res.status(200).send(challenge); // 返回随机字符串，完成验证
  } else {
    res.status(403).send('❌ 验证失败：Token不匹配或Mode错误'); // 403拒绝访问
  }
});

// 处理POST请求：接收Meta推送的Webhook事件（如消息、状态更新）
app.post('/', (req, res) => {
  // 打印时间戳和完整的请求体（方便在Render日志查看）
  const timestamp = new Date().toISOString().replace('T', ' ').slice(0, 19);
  console.log(`\n📥 Webhook接收时间：${timestamp}`);
  console.log('📝 Webhook内容：\n', JSON.stringify(req.body, null, 2));
  
  // 必须返回200，否则Meta会重试（默认重试策略：多次失败后暂停推送）
  res.status(200).end('Webhook已接收');
});

// 启动服务器
app.listen(port, () => {
  console.log(`🚀 服务器已启动，监听端口：${port}`);
});
