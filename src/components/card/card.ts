import { BaseElement } from '../../core/base-element.js';

export class VrayCard extends BaseElement {
  static get observedAttributes() {
    return ['shadow', 'hoverable', 'bordered'];
  }

  get shadow() {
    return this.getAttribute('shadow') || 'default';
  }

  set shadow(value: string) {
    this.setAttributeSafe('shadow', value);
  }

  get hoverable() {
    return this.hasAttribute('hoverable');
  }

  set hoverable(value: boolean) {
    this.setBooleanAttribute('hoverable', value);
  }

  get bordered() {
    return this.hasAttribute('bordered');
  }

  set bordered(value: boolean) {
    this.setBooleanAttribute('bordered', value);
  }

  protected render() {
    this._shadowRoot.innerHTML = '';
    
    const style = this.createStyle(`
      :host {
        display: block;
      }
      
      .card {
        background: white;
        border-radius: 8px;
        overflow: hidden;
        transition: all 0.3s ease;
      }
      
      /* 阴影样式 */
      .card.shadow-none {
        box-shadow: none;
      }
      
      .card.shadow-default {
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
      }
      
      .card.shadow-medium {
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
      }
      
      .card.shadow-large {
        box-shadow: 0 10px 15px rgba(0, 0, 0, 0.1);
      }
      
      /* 边框 */
      .card.bordered {
        border: 1px solid #e5e7eb;
      }
      
      /* 悬停效果 */
      .card.hoverable {
        cursor: pointer;
      }
      
      .card.hoverable:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
      }
      
      .card-content {
        padding: 1rem;
      }
    `);
    
    const card = document.createElement('div');
    card.className = `card shadow-${this.shadow}`;
    
    if (this.hoverable) {
      card.classList.add('hoverable');
    }
    
    if (this.bordered) {
      card.classList.add('bordered');
    }
    
    const content = document.createElement('div');
    content.className = 'card-content';
    
    const slot = document.createElement('slot');
    content.appendChild(slot);
    
    card.appendChild(content);
    
    this._shadowRoot.appendChild(style);
    this._shadowRoot.appendChild(card);
  }

  protected addEventListeners() {
    if (this.hoverable) {
      this.addEventListener('click', this.handleClick);
    }
  }

  protected removeEventListeners() {
    this.removeEventListener('click', this.handleClick);
  }

  private handleClick = (event: Event) => {
    this.emit('vray-click', { originalEvent: event });
  };
}

customElements.define('vray-card', VrayCard);