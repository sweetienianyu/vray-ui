import { BaseElement } from '../../core/base-element.js';

export class VrayAvatar extends BaseElement {
  static get observedAttributes() {
    return ['src', 'alt', 'size', 'shape', 'icon', 'text'];
  }

  get src() {
    return this.getAttribute('src') || '';
  }

  set src(value: string) {
    this.setAttributeSafe('src', value);
  }

  get alt() {
    return this.getAttribute('alt') || '';
  }

  set alt(value: string) {
    this.setAttributeSafe('alt', value);
  }

  get size() {
    return this.getAttribute('size') || 'medium';
  }

  set size(value: string) {
    this.setAttributeSafe('size', value);
  }

  get shape() {
    return this.getAttribute('shape') || 'circle';
  }

  set shape(value: string) {
    this.setAttributeSafe('shape', value);
  }

  get icon() {
    return this.getAttribute('icon') || '';
  }

  set icon(value: string) {
    this.setAttributeSafe('icon', value);
  }

  get text() {
    return this.getAttribute('text') || '';
  }

  set text(value: string) {
    this.setAttributeSafe('text', value);
  }

  protected render() {
    this._shadowRoot.innerHTML = '';
    
    const style = this.createStyle(`
      :host {
        display: inline-block;
      }
      
      .avatar {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        background-color: #f3f4f6;
        color: #6b7280;
        font-weight: 500;
        overflow: hidden;
        position: relative;
      }
      
      /* 尺寸 */
      .avatar.small {
        width: 24px;
        height: 24px;
        font-size: 12px;
      }
      
      .avatar.medium {
        width: 40px;
        height: 40px;
        font-size: 16px;
      }
      
      .avatar.large {
        width: 64px;
        height: 64px;
        font-size: 24px;
      }
      
      /* 形状 */
      .avatar.circle {
        border-radius: 50%;
      }
      
      .avatar.square {
        border-radius: 6px;
      }
      
      .avatar img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
      
      .avatar-text {
        text-transform: uppercase;
      }
      
      .avatar-icon {
        font-size: 0.8em;
      }
    `);
    
    const avatar = document.createElement('div');
    avatar.className = `avatar ${this.size} ${this.shape}`;
    
    if (this.src) {
      // 显示图片
      const img = document.createElement('img');
      img.src = this.src;
      img.alt = this.alt;
      img.onerror = () => {
        // 图片加载失败时显示文字或图标
        this.renderFallback(avatar);
      };
      avatar.appendChild(img);
    } else {
      // 显示文字或图标
      this.renderFallback(avatar);
    }
    
    this._shadowRoot.appendChild(style);
    this._shadowRoot.appendChild(avatar);
  }

  private renderFallback(container: HTMLElement) {
    container.innerHTML = '';
    
    if (this.text) {
      const textElement = document.createElement('span');
      textElement.className = 'avatar-text';
      textElement.textContent = this.text.charAt(0);
      container.appendChild(textElement);
    } else if (this.icon) {
      const iconElement = document.createElement('span');
      iconElement.className = 'avatar-icon';
      iconElement.textContent = this.icon;
      container.appendChild(iconElement);
    } else {
      // 默认用户图标
      const defaultIcon = document.createElement('span');
      defaultIcon.className = 'avatar-icon';
      defaultIcon.textContent = '👤';
      container.appendChild(defaultIcon);
    }
  }
}

customElements.define('vray-avatar', VrayAvatar);