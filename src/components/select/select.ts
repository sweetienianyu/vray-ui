import { BaseElement } from '../../core/base-element.js';

export class VraySelect extends BaseElement {
  static get observedAttributes() {
    return ['size', 'placeholder', 'disabled', 'value', 'multiple'];
  }

  private _select!: HTMLSelectElement;

  get size() {
    return this.getAttribute('size') || 'medium';
  }

  set size(value: string) {
    this.setAttributeSafe('size', value);
  }

  get placeholder() {
    return this.getAttribute('placeholder') || '';
  }

  set placeholder(value: string) {
    this.setAttributeSafe('placeholder', value);
  }

  get disabled() {
    return this.hasAttribute('disabled');
  }

  set disabled(value: boolean) {
    this.setBooleanAttribute('disabled', value);
  }

  get value() {
    if (this._select) {
      return this.multiple ? 
        Array.from(this._select.selectedOptions).map(option => option.value) :
        this._select.value;
    }
    return this.getAttribute('value') || '';
  }

  set value(value: string | string[]) {
    const stringValue = Array.isArray(value) ? value.join(',') : value;
    this.setAttributeSafe('value', stringValue);
    if (this._select) {
      if (this.multiple && Array.isArray(value)) {
        Array.from(this._select.options).forEach(option => {
          option.selected = value.includes(option.value);
        });
      } else {
        this._select.value = stringValue;
      }
    }
  }

  get multiple() {
    return this.hasAttribute('multiple');
  }

  set multiple(value: boolean) {
    this.setBooleanAttribute('multiple', value);
  }

  protected render() {
    this._shadowRoot.innerHTML = '';
    
    const style = this.createStyle(`
      :host {
        display: inline-block;
        width: 100%;
      }
      
      select {
        width: 100%;
        border: 1px solid #d1d5db;
        border-radius: 6px;
        font-family: inherit;
        background: white;
        transition: all 0.2s ease;
        outline: none;
        box-sizing: border-box;
        cursor: pointer;
      }
      
      select:focus {
        border-color: #3b82f6;
        box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
      }
      
      select:disabled {
        background-color: #f3f4f6;
        cursor: not-allowed;
        opacity: 0.6;
      }
      
      /* 尺寸 */
      select.small {
        padding: 4px 8px;
        font-size: 12px;
        height: 28px;
      }
      
      select.medium {
        padding: 8px 12px;
        font-size: 14px;
        height: 36px;
      }
      
      select.large {
        padding: 12px 16px;
        font-size: 16px;
        height: 44px;
      }
      
      select[multiple] {
        height: auto;
        min-height: 80px;
      }
      
      .placeholder-option {
        color: #9ca3af;
      }
    `);
    
    this._select = document.createElement('select');
    this._select.disabled = this.disabled;
    this._select.multiple = this.multiple;
    this._select.className = this.size;
    
    // 添加占位符选项
    if (this.placeholder && !this.multiple) {
      const placeholderOption = document.createElement('option');
      placeholderOption.value = '';
      placeholderOption.textContent = this.placeholder;
      placeholderOption.disabled = true;
      placeholderOption.selected = true;
      placeholderOption.className = 'placeholder-option';
      this._select.appendChild(placeholderOption);
    }
    
    const slot = document.createElement('slot');
    this._select.appendChild(slot);
    
    this._shadowRoot.appendChild(style);
    this._shadowRoot.appendChild(this._select);
    
    // 设置初始值
    setTimeout(() => {
      const initialValue = this.getAttribute('value');
      if (initialValue) {
        if (this.multiple) {
          const values = initialValue.split(',');
          Array.from(this._select.options).forEach(option => {
            option.selected = values.includes(option.value);
          });
        } else {
          this._select.value = initialValue;
        }
      }
    }, 0);
  }

  protected addEventListeners() {
    if (this._select) {
      this._select.addEventListener('change', this.handleChange);
      this._select.addEventListener('focus', this.handleFocus);
      this._select.addEventListener('blur', this.handleBlur);
    }
  }

  protected removeEventListeners() {
    if (this._select) {
      this._select.removeEventListener('change', this.handleChange);
      this._select.removeEventListener('focus', this.handleFocus);
      this._select.removeEventListener('blur', this.handleBlur);
    }
  }

  private handleChange = (event: Event) => {
    const target = event.target as HTMLSelectElement;
    const value = this.multiple ? 
      Array.from(target.selectedOptions).map(option => option.value) :
      target.value;
    
    const stringValue = Array.isArray(value) ? value.join(',') : value;
    this.setAttributeSafe('value', stringValue);
    
    this.emit('vray-change', {
      value,
      originalEvent: event
    });
  };

  private handleFocus = (event: Event) => {
    this.emit('vray-focus', { originalEvent: event });
  };

  private handleBlur = (event: Event) => {
    this.emit('vray-blur', { originalEvent: event });
  };

  focus() {
    this._select?.focus();
  }

  blur() {
    this._select?.blur();
  }

  addOption(value: string, text: string) {
    if (this._select) {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = text;
      this._select.appendChild(option);
    }
  }

  removeOption(value: string) {
    if (this._select) {
      const option = this._select.querySelector(`option[value="${value}"]`);
      if (option) {
        option.remove();
      }
    }
  }

  clearOptions() {
    if (this._select) {
      // 保留占位符选项
      const placeholderOption = this._select.querySelector('.placeholder-option');
      this._select.innerHTML = '';
      if (placeholderOption) {
        this._select.appendChild(placeholderOption);
      }
    }
  }
}

customElements.define('vray-select', VraySelect);