export abstract class BaseElement extends HTMLElement {
  protected _shadowRoot: ShadowRoot;
  protected _isConnected = false;
  private _renderScheduled = false;

  constructor() {
    super();
    this._shadowRoot = this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    if (!this._isConnected) {
      this._isConnected = true;
      this.scheduleRender();
      // 移除这里的 addEventListeners 调用
    }
  }

  disconnectedCallback() {
    this._isConnected = false;
    this.removeEventListeners();
  }

  attributeChangedCallback(name: string, oldValue: string, newValue: string) {
    if (oldValue !== newValue && this._isConnected) {
      this.scheduleRender();
    }
  }

  private scheduleRender() {
    if (!this._renderScheduled) {
      this._renderScheduled = true;
      requestAnimationFrame(() => {
        this._renderScheduled = false;
        this.render();
        // 在render完成后绑定事件监听器
        this.addEventListeners();
      });
    }
  }

  protected abstract render(): void;
  protected addEventListeners(): void {}
  protected removeEventListeners(): void {}

  protected createStyle(css: string): HTMLStyleElement {
    const style = document.createElement('style');
    style.textContent = css;
    return style;
  }

  protected emit(eventName: string, detail?: any) {
    this.dispatchEvent(new CustomEvent(eventName, {
      detail,
      bubbles: true,
      composed: true
    }));
  }

  // 安全的属性设置方法
  protected setAttributeSafe(name: string, value: string) {
    if (this.getAttribute(name) !== value) {
      this.setAttribute(name, value);
    }
  }

  protected removeAttributeSafe(name: string) {
    if (this.hasAttribute(name)) {
      this.removeAttribute(name);
    }
  }

  protected setBooleanAttribute(name: string, value: boolean) {
    if (value) {
      if (!this.hasAttribute(name)) {
        this.setAttribute(name, '');
      }
    } else {
      if (this.hasAttribute(name)) {
        this.removeAttribute(name);
      }
    }
  }
}