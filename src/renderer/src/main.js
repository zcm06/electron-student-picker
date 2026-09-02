import { createApp } from 'vue'
import 'animal-island-vue/style'
import App from './App.vue'
import router from './router'
import './assets/base.css'

// 全局注册 animal-island-vue 组件
import {
  Button,
  Card,
  Checkbox,
  Input,
  Modal,
  NotificationContainer,
  Select,
  Table,
  Title
} from 'animal-island-vue'

const app = createApp(App)
app.component('Button', Button)
app.component('Card', Card)
app.component('Checkbox', Checkbox)
app.component('Input', Input)
app.component('Modal', Modal)
app.component('NotificationContainer', NotificationContainer)
app.component('Select', Select)
app.component('Table', Table)
app.component('Title', Title)
app.use(router)
app.mount('#app')