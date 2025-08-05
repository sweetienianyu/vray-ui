# 🌊 Vray UI 组件库

基于 Web Components 的现代化组件库，提供丰富的UI组件和优雅的设计。

## ✨ 特性

- 🚀 **现代化技术栈**：基于 Web Components 和 TypeScript
- 🎨 **优雅设计**：简洁美观的UI设计
- 📦 **开箱即用**：无需复杂配置，直接引入使用
- 🔧 **高度可定制**：支持主题定制和样式覆盖
- 📱 **响应式设计**：完美适配各种屏幕尺寸
- 🌐 **浏览器兼容**：支持现代浏览器

## 🎯 在线预览

[查看在线演示](https://sweetienianyu.github.io/vray-ui/)

## 📦 安装

```bash
npm install vray-ui
```

或者直接通过CDN引入：

```html
<script type="module" src="https://unpkg.com/vray-ui/dist/index.js"></script>
```

## 🚀 快速开始

```html
<!DOCTYPE html>
<html>
<head>
  <title>Vray UI Demo</title>
</head>
<body>
  <!-- 按钮组件 -->
  <vray-button type="primary">主要按钮</vray-button>
  
  <!-- 输入框组件 -->
  <vray-input placeholder="请输入内容"></vray-input>
  
  <!-- 表格组件 -->
  <vray-table id="demo-table"></vray-table>
  
  <script type="module">
    import './dist/index.js';
    
    // 初始化表格
    const table = document.getElementById('demo-table');
    table.setColumns([
      { key: 'name', title: '姓名' },
      { key: 'age', title: '年龄' }
    ]);
    table.setData([
      { name: '张三', age: 25 },
      { name: '李四', age: 30 }
    ]);
  </script>
</body>
</html>
```

## 📚 组件列表

### 基础组件
- [x] **Button** - 按钮组件
- [x] **Input** - 输入框组件
- [x] **Select** - 选择器组件
- [x] **Checkbox** - 复选框组件
- [x] **Radio** - 单选框组件
- [x] **Switch** - 开关组件

### 数据展示
- [x] **Table** - 表格组件
- [x] **Card** - 卡片组件
- [x] **Badge** - 徽章组件
- [x] **Avatar** - 头像组件
- [x] **Progress** - 进度条组件

### 反馈组件
- [x] **Modal** - 模态框组件
- [x] **Toast** - 消息提示组件

### 表单组件
- [x] **Form** - 表单组件
- [x] **FormItem** - 表单项组件

## 🔧 开发

```bash
# 克隆项目
git clone https://github.com/sweetienianyu/vray-ui.git

# 安装依赖
cd vray-ui
npm install

# 启动开发服务器
npm run dev

# 构建项目
npm run build
```

## 📖 API 文档

### Button 组件

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| type | string | 'default' | 按钮类型：primary, default, success, warning, error |
| size | string | 'medium' | 按钮尺寸：small, medium, large |
| disabled | boolean | false | 是否禁用 |
| loading | boolean | false | 是否加载中 |

### Table 组件

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| striped | boolean | false | 是否显示斑马纹 |
| bordered | boolean | false | 是否显示边框 |
| hoverable | boolean | false | 是否显示悬停效果 |
| size | string | 'md' | 表格尺寸：sm, md, lg |
| loading | boolean | false | 是否显示加载状态 |

#### 方法

- `setColumns(columns)` - 设置表格列
- `setData(data)` - 设置表格数据

#### 事件

- `vray-sort` - 排序事件

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License