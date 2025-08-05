import { BaseElement } from '../../core/base-element.js';

export class VrayInput extends BaseElement {
  static get observedAttributes() {
    return ['type', 'placeholder', 'disabled', 'readonly', 'size', 'value'];
  }

  private _input!: HTMLInputElement;

  get type() {
    return this.getAttribute('type') || 'text';
  }

  set type(value: string) {
    this.setAttributeSafe('type', value);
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

  get readonly() {
    return this.hasAttribute('readonly');
  }

  set readonly(value: boolean) {
    this.setBooleanAttribute('readonly', value);
  }

  get size() {
    return this.getAttribute('size') || 'medium';
  }

  set size(value: string) {
    this.setAttributeSafe('size', value);
  }

  get value() {
    return this._input?.value || this.getAttribute('value') || '';
  }

  set value(value: string) {
    if (this._input) {
      this._input.value = value;
    }
    this.setAttributeSafe('value', value);
  }

  protected render() {
    this._shadowRoot.innerHTML = '';
    
    const style = this.createStyle(`
      :host {
        display: inline-block;
        width: 100%;
      }
      
      input {
        width: 100%;
        border: 1px solid #d1d5db;
        border-radius: 6px;
        font-family: inherit;
        transition: all 0.2s ease;
        outline: none;
        box-sizing: border-box;
      }
      
      input:focus {
        border-color: #3b82f6;
        box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
      }
      
      input:disabled {
        background-color: #f3f4f6;
        cursor: not-allowed;
        opacity: 0.6;
      }
      
      input:readonly {
        background-color: #f9fafb;
      }
      
      /* 尺寸 */
      input.small {
        padding: 4px 8px;
        font-size: 12px;
        height: 28px;
      }
      
      input.medium {
        padding: 8px 12px;
        font-size: 14px;
        height: 36px;
      }
      
      input.large {
        padding: 12px 16px;
        font-size: 16px;
        height: 44px;
      }
      
      input::placeholder {
        color: #9ca3af;
      }
    `);
    
    this._input = document.createElement('input');
    this._input.type = this.type;
    this._input.placeholder = this.placeholder;
    this._input.disabled = this.disabled;
    this._input.readOnly = this.readonly;
    this._input.className = this.size;
    this._input.value = this.getAttribute('value') || '';
    
    this._shadowRoot.appendChild(style);
    this._shadowRoot.appendChild(this._input);
  }

  protected addEventListeners() {
    if (this._input) {
      this._input.addEventListener('input', this.handleInput);
      this._input.addEventListener('change', this.handleChange);
      this._input.addEventListener('focus', this.handleFocus);
      this._input.addEventListener('blur', this.handleBlur);
    }
  }

  protected removeEventListeners() {
    if (this._input) {
      this._input.removeEventListener('input', this.handleInput);
      this._input.removeEventListener('change', this.handleChange);
      this._input.removeEventListener('focus', this.handleFocus);
      this._input.removeEventListener('blur', this.handleBlur);
    }
  }

  private handleInput = (event: Event) => {
    const target = event.target as HTMLInputElement;
    this.setAttributeSafe('value', target.value);
    this.emit('vray-input', { value: target.value, originalEvent: event });
  };

  private handleChange = (event: Event) => {
    const target = event.target as HTMLInputElement;
    this.emit('vray-change', { value: target.value, originalEvent: event });
  };

  private handleFocus = (event: Event) => {
    this.emit('vray-focus', { originalEvent: event });
  };

  private handleBlur = (event: Event) => {
    this.emit('vray-blur', { originalEvent: event });
  };

  focus() {
    this._input?.focus();
  }

  blur() {
    this._input?.blur();
  }
}

customElements.define('vray-input', VrayInput);