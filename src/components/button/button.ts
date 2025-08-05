import { BaseElement } from '../../core/base-element.js';

export class VrayButton extends BaseElement {
  static get observedAttributes() {
    return ['type', 'size', 'disabled', 'loading'];
  }

  get type() {
    return this.getAttribute('type') || 'default';
  }

  set type(value: string) {
    this.setAttributeSafe('type', value);
  }

  get size() {
    return this.getAttribute('size') || 'medium';
  }

  set size(value: string) {
    this.setAttributeSafe('size', value);
  }

  get disabled() {
    return this.hasAttribute('disabled');
  }

  set disabled(value: boolean) {
    this.setBooleanAttribute('disabled', value);
  }

  get loading() {
    return this.hasAttribute('loading');
  }

  set loading(value: boolean) {
    this.setBooleanAttribute('loading', value);
  }

  protected render() {
    this._shadowRoot.innerHTML = '';
    
    const style = this.createStyle(`
      :host {
        display: inline-block;
      }
      
      button {
        border: none;
        border-radius: 6px;
        cursor: pointer;
        font-family: inherit;
        font-weight: 500;
        transition: all 0.2s ease;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        outline: none;
        position: relative;
      }
      
      button:disabled {
        cursor: not-allowed;
        opacity: 0.6;
      }
      
      /* 尺寸 */
      button.small {
        padding: 4px 12px;
        font-size: 12px;
        height: 28px;
      }
      
      button.medium {
        padding: 8px 16px;
        font-size: 14px;
        height: 36px;
      }
      
      button.large {
        padding: 12px 20px;
        font-size: 16px;
        height: 44px;
      }
      
      /* 类型 */
      button.default {
        background: #ffffff;
        color: #374151;
        border: 1px solid #d1d5db;
      }
      
      button.default:hover:not(:disabled) {
        background: #f9fafb;
        border-color: #9ca3af;
      }
      
      button.primary {
        background: #3b82f6;
        color: white;
        border: 1px solid #3b82f6;
      }
      
      button.primary:hover:not(:disabled) {
        background: #2563eb;
        border-color: #2563eb;
      }
      
      button.success {
        background: #10b981;
        color: white;
        border: 1px solid #10b981;
      }
      
      button.success:hover:not(:disabled) {
        background: #059669;
        border-color: #059669;
      }
      
      button.warning {
        background: #f59e0b;
        color: white;
        border: 1px solid #f59e0b;
      }
      
      button.warning:hover:not(:disabled) {
        background: #d97706;
        border-color: #d97706;
      }
      
      button.error {
        background: #ef4444;
        color: white;
        border: 1px solid #ef4444;
      }
      
      button.error:hover:not(:disabled) {
        background: #dc2626;
        border-color: #dc2626;
      }
      
      .loading-spinner {
        width: 14px;
        height: 14px;
        border: 2px solid currentColor;
        border-top: 2px solid transparent;
        border-radius: 50%;
        animation: spin 1s linear infinite;
      }
      
      @keyframes spin {
        to {
          transform: rotate(360deg);
        }
      }
    `);
    
    const button = document.createElement('button');
    button.className = `${this.type} ${this.size}`;
    button.disabled = this.disabled || this.loading;
    
    if (this.loading) {
      const spinner = document.createElement('div');
      spinner.className = 'loading-spinner';
      button.appendChild(spinner);
    }
    
    const slot = document.createElement('slot');
    button.appendChild(slot);
    
    this._shadowRoot.appendChild(style);
    this._shadowRoot.appendChild(button);
  }

  protected addEventListeners() {
    this.addEventListener('click', this.handleClick);
  }

  protected removeEventListeners() {
    this.removeEventListener('click', this.handleClick);
  }

  private handleClick = (event: Event) => {
    if (this.disabled || this.loading) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    
    this.emit('vray-click', { originalEvent: event });
  };
}

customElements.define('vray-button', VrayButton);