import { BaseElement } from '../../core/base-element.js';

export class VrayModal extends BaseElement {
  static get observedAttributes() {
    return ['open', 'size', 'closable', 'mask-closable'];
  }

  private _overlay!: HTMLElement;
  private _modal!: HTMLElement;

  get open() {
    return this.hasAttribute('open');
  }

  set open(value: boolean) {
    this.setBooleanAttribute('open', value);
  }

  get size() {
    return this.getAttribute('size') || 'md';
  }

  set size(value: string) {
    this.setAttributeSafe('size', value);
  }

  get closable() {
    return this.getAttribute('closable') !== 'false';
  }

  set closable(value: boolean) {
    this.setAttributeSafe('closable', value.toString());
  }

  get maskClosable() {
    return this.getAttribute('mask-closable') !== 'false';
  }

  set maskClosable(value: boolean) {
    this.setAttributeSafe('mask-closable', value.toString());
  }

  protected render() {
    this._shadowRoot.innerHTML = '';
    
    const style = this.createStyle(`
      :host {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        z-index: 1000;
        display: none;
      }
      
      :host([open]) {
        display: flex;
      }
      
      .modal-overlay {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        box-sizing: border-box;
        animation: fadeIn 0.3s ease;
      }
      
      .modal-container {
        background: white;
        border-radius: 8px;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
        position: relative;
        max-height: 90vh;
        overflow: hidden;
        display: flex;
        flex-direction: column;
        animation: slideIn 0.3s ease;
      }
      
      .modal-container.sm {
        width: 400px;
        max-width: 90vw;
      }
      
      .modal-container.md {
        width: 600px;
        max-width: 90vw;
      }
      
      .modal-container.lg {
        width: 800px;
        max-width: 90vw;
      }
      
      .modal-header {
        padding: 20px 24px;
        border-bottom: 1px solid #e5e7eb;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      
      .modal-title {
        font-size: 18px;
        font-weight: 600;
        color: #111827;
        margin: 0;
      }
      
      .modal-close {
        background: none;
        border: none;
        font-size: 20px;
        cursor: pointer;
        padding: 4px;
        border-radius: 4px;
        color: #6b7280;
        transition: all 0.2s ease;
      }
      
      .modal-close:hover {
        background: #f3f4f6;
        color: #374151;
      }
      
      .modal-body {
        padding: 24px;
        flex: 1;
        overflow-y: auto;
      }
      
      .modal-footer {
        padding: 16px 24px;
        border-top: 1px solid #e5e7eb;
        display: flex;
        justify-content: flex-end;
        gap: 12px;
      }
      
      @keyframes fadeIn {
        from {
          opacity: 0;
        }
        to {
          opacity: 1;
        }
      }
      
      @keyframes slideIn {
        from {
          opacity: 0;
          transform: translateY(-50px) scale(0.9);
        }
        to {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
      }
    `);
    
    this._shadowRoot.appendChild(style);
    
    this._overlay = document.createElement('div');
    this._overlay.className = 'modal-overlay';
    
    this._modal = document.createElement('div');
    this._modal.className = `modal-container ${this.size}`;
    
    // Header
    const header = document.createElement('div');
    header.className = 'modal-header';
    
    const title = document.createElement('h3');
    title.className = 'modal-title';
    
    const titleSlot = document.createElement('slot');
    titleSlot.name = 'title';
    title.appendChild(titleSlot);
    
    header.appendChild(title);
    
    if (this.closable) {
      const closeBtn = document.createElement('button');
      closeBtn.className = 'modal-close';
      closeBtn.innerHTML = '×';
      closeBtn.addEventListener('click', () => this.close());
      header.appendChild(closeBtn);
    }
    
    // Body
    const body = document.createElement('div');
    body.className = 'modal-body';
    
    const bodySlot = document.createElement('slot');
    body.appendChild(bodySlot);
    
    // Footer
    const footer = document.createElement('div');
    footer.className = 'modal-footer';
    
    const footerSlot = document.createElement('slot');
    footerSlot.name = 'footer';
    footer.appendChild(footerSlot);
    
    this._modal.appendChild(header);
    this._modal.appendChild(body);
    this._modal.appendChild(footer);
    
    this._overlay.appendChild(this._modal);
    this._shadowRoot.appendChild(this._overlay);
  }
  
  protected addEventListeners() {
    if (this._overlay && this.maskClosable) {
      this._overlay.addEventListener('click', this.handleOverlayClick);
    }
    
    document.addEventListener('keydown', this.handleKeyDown);
  }

  protected removeEventListeners() {
    if (this._overlay) {
      this._overlay.removeEventListener('click', this.handleOverlayClick);
    }
    
    document.removeEventListener('keydown', this.handleKeyDown);
  }

  private handleOverlayClick = (event: Event) => {
    if (event.target === this._overlay) {
      this.close();
    }
  };

  private handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && this.open && this.closable) {
      this.close();
    }
  };

  public show() {
    this.open = true;
    document.body.style.overflow = 'hidden';
    this.emit('vray-open');
  }

  public close() {
    this.open = false;
    document.body.style.overflow = '';
    this.emit('vray-close');
  }
}

customElements.define('vray-modal', VrayModal);