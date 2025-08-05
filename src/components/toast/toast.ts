import { BaseElement } from '../../core/base-element.js';

export class VrayToast extends BaseElement {
  static get observedAttributes() {
    return ['type', 'title', 'closable', 'duration'];
  }

  private _timer?: number;

  get type() {
    return this.getAttribute('type') || 'info';
  }

  set type(value: string) {
    this.setAttributeSafe('type', value);
  }

  get title() {
    return this.getAttribute('title') || '';
  }

  set title(value: string) {
    this.setAttributeSafe('title', value);
  }

  get closable() {
    return this.getAttribute('closable') !== 'false';
  }

  set closable(value: boolean) {
    this.setAttributeSafe('closable', value.toString());
  }

  get duration() {
    const duration = this.getAttribute('duration');
    return duration ? parseInt(duration, 10) : 3000;
  }

  set duration(value: number) {
    this.setAttributeSafe('duration', value.toString());
  }

  protected render() {
    this._shadowRoot.innerHTML = '';
    
    const style = this.createStyle(`
      :host {
        display: block;
        margin-bottom: 8px;
        animation: slideInRight 0.3s ease;
      }
      
      .toast {
        background: white;
        border-radius: 6px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        padding: 16px;
        display: flex;
        align-items: flex-start;
        gap: 12px;
        border-left: 4px solid;
        min-width: 300px;
        max-width: 400px;
      }
      
      .toast.success {
        border-left-color: #52c41a;
      }
      
      .toast.error {
        border-left-color: #ff4d4f;
      }
      
      .toast.warning {
        border-left-color: #faad14;
      }
      
      .toast.info {
        border-left-color: #1890ff;
      }
      
      .toast-icon {
        font-size: 16px;
        margin-top: 2px;
      }
      
      .toast-icon.success {
        color: #52c41a;
      }
      
      .toast-icon.error {
        color: #ff4d4f;
      }
      
      .toast-icon.warning {
        color: #faad14;
      }
      
      .toast-icon.info {
        color: #1890ff;
      }
      
      .toast-content {
        flex: 1;
      }
      
      .toast-title {
        font-weight: 600;
        color: #262626;
        margin: 0 0 4px 0;
        font-size: 14px;
      }
      
      .toast-message {
        color: #595959;
        margin: 0;
        font-size: 14px;
        line-height: 1.4;
      }
      
      .toast-close {
        background: none;
        border: none;
        font-size: 16px;
        cursor: pointer;
        padding: 0;
        color: #8c8c8c;
        transition: color 0.2s ease;
      }
      
      .toast-close:hover {
        color: #262626;
      }
      
      @keyframes slideInRight {
        from {
          opacity: 0;
          transform: translateX(100%);
        }
        to {
          opacity: 1;
          transform: translateX(0);
        }
      }
      
      @keyframes slideOutRight {
        from {
          opacity: 1;
          transform: translateX(0);
        }
        to {
          opacity: 0;
          transform: translateX(100%);
        }
      }
      
      :host(.removing) {
        animation: slideOutRight 0.3s ease;
      }
    `);
    
    this._shadowRoot.appendChild(style);
    
    const toast = document.createElement('div');
    toast.className = `toast ${this.type}`;
    
    // Icon
    const icon = document.createElement('span');
    icon.className = `toast-icon ${this.type}`;
    
    switch (this.type) {
      case 'success':
        icon.textContent = '✓';
        break;
      case 'error':
        icon.textContent = '✕';
        break;
      case 'warning':
        icon.textContent = '⚠';
        break;
      case 'info':
      default:
        icon.textContent = 'ℹ';
        break;
    }
    
    toast.appendChild(icon);
    
    // Content
    const content = document.createElement('div');
    content.className = 'toast-content';
    
    if (this.title) {
      const title = document.createElement('div');
      title.className = 'toast-title';
      title.textContent = this.title;
      content.appendChild(title);
    }
    
    const message = document.createElement('div');
    message.className = 'toast-message';
    
    const slot = document.createElement('slot');
    message.appendChild(slot);
    
    content.appendChild(message);
    toast.appendChild(content);
    
    // Close button
    if (this.closable) {
      const closeBtn = document.createElement('button');
      closeBtn.className = 'toast-close';
      closeBtn.innerHTML = '×';
      closeBtn.addEventListener('click', () => this.close());
      toast.appendChild(closeBtn);
    }
    
    this._shadowRoot.appendChild(toast);
    
    // Auto close
    if (this.duration > 0) {
      this._timer = window.setTimeout(() => {
        this.close();
      }, this.duration);
    }
  }
  
  public close() {
    if (this._timer) {
      clearTimeout(this._timer);
    }
    
    this.classList.add('removing');
    
    setTimeout(() => {
      this.emit('vray-close');
      this.remove();
    }, 300);
  }
  
  disconnectedCallback() {
    super.disconnectedCallback();
    if (this._timer) {
      clearTimeout(this._timer);
    }
  }
}

export class VrayToastManager {
  private container: HTMLElement | null = null;
  private position: string = 'top-right';
  
  constructor() {
    this.initContainer();
  }
  
  private initContainer() {
    if (this.container) return;
    
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.createContainer());
    } else {
      this.createContainer();
    }
  }
  
  private createContainer() {
    if (this.container) return;
    
    this.container = document.createElement('div');
    this.container.style.cssText = `
      position: fixed;
      z-index: 9999;
      pointer-events: none;
    `;
    this.updatePosition();
    document.body.appendChild(this.container);
  }
  
  private updatePosition() {
    if (!this.container) return;
    
    const positions = {
      'top-right': 'top: 20px; right: 20px;',
      'top-left': 'top: 20px; left: 20px;',
      'top-center': 'top: 20px; left: 50%; transform: translateX(-50%);',
      'bottom-right': 'bottom: 20px; right: 20px;',
      'bottom-left': 'bottom: 20px; left: 20px;',
      'bottom-center': 'bottom: 20px; left: 50%; transform: translateX(-50%);'
    };
    
    this.container.style.cssText += positions[this.position as keyof typeof positions] || positions['top-right'];
  }
  
  public show(message: string, options: {
    type?: 'success' | 'error' | 'warning' | 'info';
    title?: string;
    duration?: number;
    closable?: boolean;
    position?: string;
  } = {}) {
    // 确保容器已创建
    if (!this.container) {
      this.createContainer();
    }
    
    if (!this.container) {
      console.error('Toast container could not be created');
      return null;
    }
    
    if (options.position && options.position !== this.position) {
      this.position = options.position;
      this.updatePosition();
    }
    
    const toast = document.createElement('vray-toast') as VrayToast;
    toast.style.pointerEvents = 'auto';
    
    if (options.type) toast.type = options.type;
    if (options.title) toast.title = options.title;
    if (options.duration !== undefined) toast.duration = options.duration;
    if (options.closable !== undefined) toast.closable = options.closable;
    
    toast.textContent = message;
    
    toast.addEventListener('vray-close', () => {
      toast.remove();
    });
    
    this.container.appendChild(toast);
    
    return toast;
  }
  
  public success(message: string, options = {}) {
    return this.show(message, { ...options, type: 'success' });
  }
  
  public error(message: string, options = {}) {
    return this.show(message, { ...options, type: 'error' });
  }
  
  public warning(message: string, options = {}) {
    return this.show(message, { ...options, type: 'warning' });
  }
  
  public info(message: string, options = {}) {
    return this.show(message, { ...options, type: 'info' });
  }
  
  public clear() {
    if (!this.container) return;
    
    const toasts = this.container.querySelectorAll('vray-toast');
    toasts.forEach(toast => (toast as VrayToast).close());
  }
}

// 全局Toast实例
export const Toast = new VrayToastManager();

// 挂载到window对象
(window as any).Toast = Toast;

customElements.define('vray-toast', VrayToast);