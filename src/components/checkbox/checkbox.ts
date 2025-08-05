import { BaseElement } from '../../core/base-element.js';

export class VrayCheckbox extends BaseElement {
  static get observedAttributes() {
    return ['checked', 'disabled', 'indeterminate', 'value', 'name', 'label'];
  }

  private _checkbox!: HTMLInputElement;
  private _updating = false;

  get checked() {
    return this.hasAttribute('checked');
  }

  set checked(value: boolean) {
    this.setBooleanAttribute('checked', value);
    if (this._checkbox) {
      this._checkbox.checked = value;
    }
  }

  get disabled() {
    return this.hasAttribute('disabled');
  }

  set disabled(value: boolean) {
    this.setBooleanAttribute('disabled', value);
  }

  get indeterminate() {
    return this.hasAttribute('indeterminate');
  }

  set indeterminate(value: boolean) {
    this.setBooleanAttribute('indeterminate', value);
    if (this._checkbox) {
      this._checkbox.indeterminate = value;
    }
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
    this.setAttributeSafe('name', value);
  }

  get label() {
    return this.getAttribute('label') || '';
  }

  set label(value: string) {
    this.setAttributeSafe('label', value);
  }

  protected render() {
    this._shadowRoot.innerHTML = '';
    
    const style = this.createStyle(`
      :host {
        display: inline-flex;
        align-items: center;
        cursor: pointer;
        user-select: none;
      }
      
      :host([disabled]) {
        cursor: not-allowed;
        opacity: 0.6;
      }
      
      .checkbox-wrapper {
        display: inline-flex;
        align-items: center;
        gap: 8px;
      }
      
      input[type="checkbox"] {
        width: 16px;
        height: 16px;
        margin: 0;
        cursor: pointer;
        accent-color: #3b82f6;
      }
      
      input[type="checkbox"]:disabled {
        cursor: not-allowed;
      }
      
      .label {
        font-size: 14px;
        color: #374151;
        cursor: pointer;
      }
      
      :host([disabled]) .label {
        cursor: not-allowed;
        color: #9ca3af;
      }
    `);
    
    const wrapper = document.createElement('div');
    wrapper.className = 'checkbox-wrapper';
    
    this._checkbox = document.createElement('input');
    this._checkbox.type = 'checkbox';
    this._checkbox.checked = this.checked;
    this._checkbox.disabled = this.disabled;
    this._checkbox.indeterminate = this.indeterminate;
    this._checkbox.value = this.value;
    this._checkbox.name = this.name;
    
    const label = document.createElement('label');
    label.className = 'label';
    label.htmlFor = 'checkbox-' + Math.random().toString(36).substr(2, 9); // 生成唯一ID
    
    this._checkbox.id = label.htmlFor; // 设置checkbox的ID
    
    // 如果有label属性，使用label属性，否则使用slot
    if (this.label) {
      label.textContent = this.label;
    } else {
      const slot = document.createElement('slot');
      label.appendChild(slot);
    }
    
    wrapper.appendChild(this._checkbox);
    wrapper.appendChild(label);
    
    this._shadowRoot.appendChild(style);
    this._shadowRoot.appendChild(wrapper);
  }

  private _eventsBound = false;

  protected addEventListeners() {
    if (!this._eventsBound) {
      if (this._checkbox) {
        this._checkbox.addEventListener('change', this.handleChange);
      }
      // 移除这行：this.addEventListener('click', this.handleClick);
      this._eventsBound = true;
    }
  }

  protected removeEventListeners() {
    if (this._eventsBound) {
      if (this._checkbox) {
        this._checkbox.removeEventListener('change', this.handleChange);
      }
      // 移除这行：this.removeEventListener('click', this.handleClick);
      this._eventsBound = false;
    }
  }

  // 删除整个 handleClick 方法
  private handleChange = (event: Event) => {
    if (this._updating) return;
    
    this._updating = true;
    const target = event.target as HTMLInputElement;
    this.setBooleanAttribute('checked', target.checked);
    
    // 清除 indeterminate 状态
    if (this.indeterminate) {
      this.indeterminate = false;
    }
    
    this.emit('vray-change', {
      checked: target.checked,
      value: this.value,
      originalEvent: event
    });
    
    this._updating = false;
  };

  private handleClick = (event: Event) => {
    if (this.disabled) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    
    // 如果点击的不是 checkbox 本身，则触发 checkbox
    if (event.target !== this._checkbox) {
      event.preventDefault();
      this._checkbox.click();
    }
  };

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null) {
    if (!this._updating) {
      super.attributeChangedCallback(name, oldValue || '', newValue || '');
    }
  }
}

customElements.define('vray-checkbox', VrayCheckbox);