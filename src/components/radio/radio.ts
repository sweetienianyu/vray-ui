import { BaseElement } from '../../core/base-element.js';

// 全局单选组管理
class RadioGroupManager {
  private static instance: RadioGroupManager;
  private groups = new Map<string, VrayRadio[]>();
  
  static getInstance() {
    if (!this.instance) {
      this.instance = new RadioGroupManager();
    }
    return this.instance;
  }
  
  register(radio: VrayRadio) {
    const name = radio.name;
    if (!name) return;
    
    if (!this.groups.has(name)) {
      this.groups.set(name, []);
    }
    
    const group = this.groups.get(name)!;
    if (!group.includes(radio)) {
      group.push(radio);
    }
  }
  
  unregister(radio: VrayRadio) {
    const name = radio.name;
    if (!name) return;
    
    const group = this.groups.get(name);
    if (group) {
      const index = group.indexOf(radio);
      if (index > -1) {
        group.splice(index, 1);
      }
      if (group.length === 0) {
        this.groups.delete(name);
      }
    }
  }
  
  setChecked(radio: VrayRadio) {
    const name = radio.name;
    if (!name) return;
    
    const group = this.groups.get(name);
    if (group) {
      // 取消同组其他 radio 的选中状态
      group.forEach(r => {
        if (r !== radio && r.checked) {
          r.setCheckedSilently(false);
        }
      });
    }
  }
}

export class VrayRadio extends BaseElement {
  static get observedAttributes() {
    return ['checked', 'disabled', 'value', 'name'];
  }

  private _container!: HTMLDivElement;
  private _circle!: HTMLDivElement;
  private _manager = RadioGroupManager.getInstance();

  get checked() {
    return this.hasAttribute('checked');
  }

  set checked(value: boolean) {
    this.setCheckedSilently(value);
    if (value) {
      this._manager.setChecked(this);
    }
  }
  
  // 静默设置选中状态，不触发互斥逻辑
  setCheckedSilently(value: boolean) {
    this.setBooleanAttribute('checked', value);
    this._updateVisualState();
  }

  get disabled() {
    return this.hasAttribute('disabled');
  }

  set disabled(value: boolean) {
    this.setBooleanAttribute('disabled', value);
    this._updateVisualState();
  }

  get value() {
    return this.getAttribute('value') || '';
  }

  set value(value: string) {
    this.setAttributeSafe('value', value);
  }

  get name() {
    return this.getAttribute('name') || '';
  }

  set name(value: string) {
    // 从旧组中移除
    this._manager.unregister(this);
    
    this.setAttributeSafe('name', value);
    
    // 注册到新组
    this._manager.register(this);
  }
  
  private _updateVisualState() {
    if (!this._circle) return;
    
    if (this.checked) {
      this._circle.style.backgroundColor = '#3b82f6';
      this._circle.style.borderColor = '#3b82f6';
      this._circle.innerHTML = '<div style="width: 6px; height: 6px; background: white; border-radius: 50%; margin: 3px;"></div>';
    } else {
      this._circle.style.backgroundColor = 'transparent';
      this._circle.style.borderColor = '#d1d5db';
      this._circle.innerHTML = '';
    }
    
    if (this.disabled) {
      this._container.style.opacity = '0.6';
      this._container.style.cursor = 'not-allowed';
    } else {
      this._container.style.opacity = '1';
      this._container.style.cursor = 'pointer';
    }
  }

  protected render() {
    this._shadowRoot.innerHTML = '';
    
    const style = this.createStyle(`
      :host {
        display: inline-flex;
        align-items: center;
        user-select: none;
      }
      
      .radio-container {
        display: flex;
        align-items: center;
        gap: 8px;
        cursor: pointer;
      }
      
      .radio-circle {
        width: 16px;
        height: 16px;
        border: 2px solid #d1d5db;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s ease;
        flex-shrink: 0;
      }
      
      .radio-circle:hover {
        border-color: #3b82f6;
      }
      
      .label {
        font-size: 14px;
        color: #374151;
        cursor: pointer;
      }
    `);
    
    this._container = document.createElement('div');
    this._container.className = 'radio-container';
    
    this._circle = document.createElement('div');
    this._circle.className = 'radio-circle';
    
    const label = document.createElement('span');
    label.className = 'label';
    const slot = document.createElement('slot');
    label.appendChild(slot);
    
    this._container.appendChild(this._circle);
    this._container.appendChild(label);
    
    this._shadowRoot.appendChild(style);
    this._shadowRoot.appendChild(this._container);
    
    this._updateVisualState();
  }

  private _eventsBound = false;

  protected addEventListeners() {
    if (this._container && !this._eventsBound) {
      this._container.addEventListener('click', this._handleClick);
      this._eventsBound = true;
    }
  }

  protected removeEventListeners() {
    if (this._container && this._eventsBound) {
      this._container.removeEventListener('click', this._handleClick);
      this._eventsBound = false;
    }
  }

  private _handleClick = (event: Event) => {
    if (this.disabled) {
      event.preventDefault();
      return;
    }
    
    // 如果已经选中，不做任何操作（单选按钮不能取消选中）
    if (this.checked) {
      return;
    }
    
    // 设置为选中
    this.checked = true;
    
    // 触发变化事件
    this.emit('vray-change', {
      checked: true,
      value: this.value,
      originalEvent: event
    });
  };

  connectedCallback() {
    super.connectedCallback();
    this._manager.register(this);
  }
  
  disconnectedCallback() {
    super.disconnectedCallback();
    this._manager.unregister(this);
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null) {
    super.attributeChangedCallback(name, oldValue || '', newValue || '');
    
    switch (name) {
      case 'checked':
      case 'disabled':
        this._updateVisualState();
        break;
      case 'name':
        if (oldValue !== newValue) {
          this._manager.unregister(this);
          this._manager.register(this);
        }
        break;
    }
  }
}

export class VrayRadioGroup extends BaseElement {
  static get observedAttributes() {
    return ['name', 'value', 'disabled'];
  }

  get name() {
    return this.getAttribute('name') || '';
  }

  set name(value: string) {
    this.setAttributeSafe('name', value);
    this._updateRadios();
  }

  get value() {
    return this.getAttribute('value') || '';
  }

  set value(value: string) {
    this.setAttributeSafe('value', value);
    this._updateRadios();
  }

  get disabled() {
    return this.hasAttribute('disabled');
  }

  set disabled(value: boolean) {
    this.setBooleanAttribute('disabled', value);
    this._updateRadios();
  }

  protected render() {
    this._shadowRoot.innerHTML = '';
    
    const style = this.createStyle(`
      :host {
        display: block;
      }
      
      .radio-group {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      
      ::slotted(vray-radio) {
        margin: 0;
      }
    `);
    
    const wrapper = document.createElement('div');
    wrapper.className = 'radio-group';
    
    const slot = document.createElement('slot');
    wrapper.appendChild(slot);
    
    this._shadowRoot.appendChild(style);
    this._shadowRoot.appendChild(wrapper);
    
    // 延迟更新，确保子元素已渲染
    setTimeout(() => this._updateRadios(), 0);
  }

  private _updateRadios() {
    const radios = this.querySelectorAll('vray-radio') as NodeListOf<VrayRadio>;
    
    radios.forEach((radio) => {
      // 设置组名
      if (this.name) {
        radio.name = this.name;
      }
      
      // 设置禁用状态
      radio.disabled = this.disabled || radio.hasAttribute('disabled');
      
      // 设置选中状态
      const shouldBeChecked = radio.value === this.value;
      radio.setCheckedSilently(shouldBeChecked);
    });
  }

  protected addEventListeners() {
    this.addEventListener('vray-change', this._handleRadioChange as EventListener);
  }

  protected removeEventListeners() {
    this.removeEventListener('vray-change', this._handleRadioChange as EventListener);
  }

  private _handleRadioChange = (event: CustomEvent) => {
    event.stopPropagation();
    
    const radio = event.target as VrayRadio;
    if (radio.checked) {
      // 更新组的值
      this.setAttributeSafe('value', radio.value);
      
      // 触发组级别的变化事件
      this.emit('vray-change', {
        value: radio.value,
        originalEvent: event
      });
    }
  };

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null) {
    super.attributeChangedCallback(name, oldValue || '', newValue || '');
    
    if (name === 'value' || name === 'name' || name === 'disabled') {
      this._updateRadios();
    }
  }
}

customElements.define('vray-radio', VrayRadio);
customElements.define('vray-radio-group', VrayRadioGroup);