import { BaseElement } from '../../core/base-element.js';

export class VrayBadge extends BaseElement {
  static get observedAttributes() {
    return ['count', 'max', 'dot', 'type', 'hidden'];
  }

  get count() {
    const count = this.getAttribute('count');
    return count ? parseInt(count, 10) : 0;
  }

  set count(value: number) {
    this.setAttributeSafe('count', value.toString());
  }

  get max() {
    const max = this.getAttribute('max');
    return max ? parseInt(max, 10) : 99;
  }

  set max(value: number) {
    this.setAttributeSafe('max', value.toString());
  }

  get dot() {
    return this.hasAttribute('dot');
  }

  set dot(value: boolean) {
    this.setBooleanAttribute('dot', value);
  }

  get type() {
    return this.getAttribute('type') || 'error';
  }

  set type(value: string) {
    this.setAttributeSafe('type', value);
  }

  get hidden() {
    return this.hasAttribute('hidden');
  }

  set hidden(value: boolean) {
    this.setBooleanAttribute('hidden', value);
  }

  protected render() {
    this._shadowRoot.innerHTML = '';
    
    const style = this.createStyle(`
      :host {
        display: inline-block;
        position: relative;
      }
      
      :host([hidden]) .badge {
        display: none;
      }
      
      .badge-wrapper {
        position: relative;
        display: inline-block;
      }
      
      .badge {
        position: absolute;
        top: 0;
        right: 0;
        transform: translate(50%, -50%);
        min-width: 20px;
        height: 20px;
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        font-weight: 500;
        color: white;
        z-index: 10;
        border: 2px solid white;
        box-sizing: border-box;
      }
      
      .badge.dot {
        min-width: 8px;
        width: 8px;
        height: 8px;
        border-radius: 50%;
        border: 1px solid white;
      }
      
      /* 类型样式 */
      .badge.primary {
        background-color: #3b82f6;
      }
      
      .badge.success {
        background-color: #10b981;
      }
      
      .badge.warning {
        background-color: #f59e0b;
      }
      
      .badge.error {
        background-color: #ef4444;
      }
      
      .badge.info {
        background-color: #6b7280;
      }
      
      .badge-content {
        display: inline-block;
      }
    `);
    
    const wrapper = document.createElement('div');
    wrapper.className = 'badge-wrapper';
    
    // 内容区域
    const content = document.createElement('div');
    content.className = 'badge-content';
    const slot = document.createElement('slot');
    content.appendChild(slot);
    
    // 徽章
    const badge = document.createElement('div');
    badge.className = `badge ${this.type}`;
    
    if (this.dot) {
      badge.classList.add('dot');
    } else if (this.count > 0) {
      const displayCount = this.count > this.max ? `${this.max}+` : this.count.toString();
      badge.textContent = displayCount;
    }
    
    // 如果没有内容且count为0，隐藏徽章
    if (!this.dot && this.count === 0) {
      badge.style.display = 'none';
    }
    
    wrapper.appendChild(content);
    wrapper.appendChild(badge);
    
    this._shadowRoot.appendChild(style);
    this._shadowRoot.appendChild(wrapper);
  }
}

customElements.define('vray-badge', VrayBadge);