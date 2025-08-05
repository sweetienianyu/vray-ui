// 导入并注册所有组件
import './components/button/button.js';
import './components/input/input.js';
import './components/select/select.js';
import './components/checkbox/checkbox.js';
import './components/radio/radio.js';
import './components/badge/badge.js';
import './components/card/card.js';
import './components/avatar/avatar.js';
import './components/progress/progress.js';
import './components/switch/switch.js';
import './components/modal/modal.js';
import './components/toast/toast.js';
import './components/form/form.js';
import './components/table/table.js';

// 导出组件
export { VrayButton } from './components/button/button.js';
export { VrayInput } from './components/input/input.js';
export { VraySelect } from './components/select/select.js';
export { VrayCheckbox } from './components/checkbox/checkbox.js';
export { VrayRadio, VrayRadioGroup } from './components/radio/radio.js';
export { VrayBadge } from './components/badge/badge.js';
export { VrayCard } from './components/card/card.js';
export { VrayAvatar } from './components/avatar/avatar.js';
export { VrayProgress } from './components/progress/progress.js';
export { VraySwitch } from './components/switch/switch.js';
export { VrayModal } from './components/modal/modal.js';
export { VrayToast, VrayToastManager, Toast } from './components/toast/toast.js';
export { VrayForm, VrayFormItem } from './components/form/form.js';
export { VrayTable } from './components/table/table.js';

// 导出核心类和工具
export { BaseElement } from './core/base-element.js';

console.log('Vray UI 组件库已加载');