import { createApp } from 'vue'
// Vant 函数式组件（Toast/Dialog 等）的样式需整体引入一次；
// 模板中的标签组件仍由 unplugin 按需编译 JS。
import 'vant/lib/index.css'
import App from './App.vue'
import router from './router'

const app = createApp(App)

app.use(router)
app.mount('#app')
