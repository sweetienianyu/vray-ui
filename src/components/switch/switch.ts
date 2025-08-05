import { BaseElement } from '../../core/base-element.js';

export class VraySwitch extends BaseElement {
  static get observedAttributes() {
    return ['checked', 'disabled', 'loading', 'size'];
  }

  private _switch!: HTMLInputElement;

  get checked() {
    return this.hasAttribute('checked');
  }

  set checked(value: boolean) {
    this.setBooleanAttribute('checked', value);
    if (this._switch) {
      this._switch.checked = value;
    }
  }

  get disabled() {
    return this.hasAttribute('disabled');
  }

  set disabled(value: boolean) {
    this.setBooleanAttribute('disabled', value);
    if (this._switch) {
      this._switch.disabled = value;
    }
  }

  get loading() {
    return this.hasAttribute('loading');
  }

  set loading(value: boolean) {
    this.setBooleanAttribute('loading', value);
  }

  get size() {
    return this.getAttribute('size') || 'md';
  }

  set size(value: string) {
    this.setAttributeSafe('size', value);
  }

  protected render() {
    this._shadowRoot.innerHTML = '';
    
    const style = this.createStyle(`
      :host {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        cursor: pointer;
      }
      
      :host([disabled]) {
        cursor: not-allowed;
        opacity: 0.6;
      }
      
      .switch-wrapper {
        position: relative;
        display: inline-block;
      }
      
      .switch-input {
        position: absolute;
        opacity: 0;
        width: 0;
        height: 0;
      }
      
      .switch-track {
        position: relative;
        border-radius: 100px;
        background: #d1d5db;
        transition: all 0.2s ease;
        cursor: pointer;
      }
      
      .switch-track.sm {
        width: 28px;
        height: 16px;
      }
      
      .switch-track.md {
        width: 44px;
        height: 22px;
      }
      
      .switch-track.lg {
        width: 56px;
        height: 28px;
      }
      
      .switch-track.checked {
        background: #3b82f6;
      }
      
      .switch-track.disabled {
        cursor: not-allowed;
      }
      
      .switch-thumb {
        position: absolute;
        top: 2px;
        left: 2px;
        background: white;
        border-radius: 50%;
        transition: all 0.2s ease;
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
        display: flex;
        align-items: center;
        justify-content: center;
      }
      
      .switch-thumb.sm {
        width: 12px;
        height: 12px;
      }
      
      .switch-thumb.md {
        width: 18px;
        height: 18px;
      }
      
      .switch-thumb.lg {
        width: 24px;
        height: 24px;
      }
      
      .switch-track.checked .switch-thumb.sm {
        transform: translateX(12px);
      }
      
      .switch-track.checked .switch-thumb.md {
        transform: translateX(22px);
      }
      
      .switch-track.checked .switch-thumb.lg {
        transform: translateX(28px);
      }
      
      .switch-label {
        font-size: 14px;
        color: #374151;
        user-select: none;
      }
      
      .loading-spinner {
        width: 10px;
        height: 10px;
        border: 1px solid #d1d5db;
        border-top: 1px solid #3b82f6;
        border-radius: 50%;
        animation: spin 1s linear infinite;
      }
      
      @keyframes spin {
        to {
          transform: rotate(360deg);
        }
      }
    `);
    
    this._shadowRoot.appendChild(style);
    
    const wrapper = document.createElement('div');
    wrapper.className = 'switch-wrapper';
    
    this._switch = document.createElement('input');
    this._switch.type = 'checkbox';
    this._switch.className = 'switch-input';
    this._switch.checked = this.checked;
    this._switch.disabled = this.disabled || this.loading;
    
    const track = document.createElement('div');
    track.className = `switch-track ${this.size}`;
    if (this.checked) track.classList.add('checked');
    if (this.disabled || this.loading) track.classList.add('disabled');
    
    const thumb = document.createElement('div');
    thumb.className = `switch-thumb ${this.size}`;
    
    if (this.loading) {
      const spinner = document.createElement('div');
      spinner.className = 'loading-spinner';
      thumb.appendChild(spinner);
    }
    
    track.appendChild(thumb);
    wrapper.appendChild(this._switch);
    wrapper.appendChild(track);
    
    this._shadowRoot.appendChild(wrapper);
    
    const labelText = this.textContent?.trim();
    if (labelText) {
      const label = document.createElement('span');
      label.className = 'switch-label';
      label.textContent = labelText;
      this._shadowRoot.appendChild(label);
    }
  }
  
  protected addEventListeners() {
    if (this._switch) {
      this._switch.addEventListener('change', this.handleChange);
    }
    this.addEventListener('click', this.handleClick);
  }

  protected removeEventListeners() {
    if (this._switch) {
      this._switch.removeEventListener('change', this.handleChange);
    }
    this.removeEventListener('click', this.handleClick);
  }

  private handleChange = (event: Event) => {
    const target = event.target as HTMLInputElement;
    this.checked = target.checked;
    this.emit('vray-change', { 
      checked: this.checked,
      originalEvent: event 
    });
  };

  private handleClick = (event: Event) => {
    if (this.disabled || this.loading) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    
    // 如果点击的不是input，则切换状态
    if (event.target !== this._switch) {
      this.checked = !this.checked;
      this.emit('vray-change', { 
        checked: this.checked,
        originalEvent: event 
      });
    }
  };
}

customElements.define('vray-switch', VraySwitch);