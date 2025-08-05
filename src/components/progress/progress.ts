import { BaseElement } from '../../core/base-element.js';

export class VrayProgress extends BaseElement {
  static get observedAttributes() {
    return ['percent', 'status', 'size', 'type', 'show-info'];
  }

  get percent() {
    const percent = this.getAttribute('percent');
    return percent ? Math.max(0, Math.min(100, parseInt(percent, 10))) : 0;
  }

  set percent(value: number) {
    this.setAttributeSafe('percent', Math.max(0, Math.min(100, value)).toString());
  }

  get status() {
    return this.getAttribute('status') || 'normal';
  }

  set status(value: string) {
    this.setAttributeSafe('status', value);
  }

  get size() {
    return this.getAttribute('size') || 'md';
  }

  set size(value: string) {
    this.setAttributeSafe('size', value);
  }

  get type() {
    return this.getAttribute('type') || 'line';
  }

  set type(value: string) {
    this.setAttributeSafe('type', value);
  }

  get showInfo() {
    return this.hasAttribute('show-info');
  }

  set showInfo(value: boolean) {
    this.setBooleanAttribute('show-info', value);
  }

  protected render() {
    this._shadowRoot.innerHTML = '';
    
    const style = this.createStyle(`
      :host {
        display: block;
        width: 100%;
      }
      
      .progress-container {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      
      .progress-line {
        flex: 1;
        background: #f5f5f5;
        border-radius: 100px;
        overflow: hidden;
        position: relative;
      }
      
      .progress-line.sm {
        height: 6px;
      }
      
      .progress-line.md {
        height: 8px;
      }
      
      .progress-line.lg {
        height: 10px;
      }
      
      .progress-bar {
        height: 100%;
        border-radius: inherit;
        transition: width 0.3s ease;
        position: relative;
      }
      
      .progress-bar.normal {
        background: #1890ff;
      }
      
      .progress-bar.success {
        background: #52c41a;
      }
      
      .progress-bar.error {
        background: #ff4d4f;
      }
      
      .progress-bar.warning {
        background: #faad14;
      }
      
      .progress-info {
        font-size: 14px;
        color: #666;
        white-space: nowrap;
      }
      
      .progress-circle {
        position: relative;
        display: inline-block;
      }
      
      .progress-circle svg {
        transform: rotate(-90deg);
      }
      
      .progress-circle-bg {
        fill: none;
        stroke: #f5f5f5;
        stroke-width: 6;
      }
      
      .progress-circle-bar {
        fill: none;
        stroke-width: 6;
        stroke-linecap: round;
        transition: stroke-dasharray 0.3s ease;
      }
      
      .progress-circle-bar.normal {
        stroke: #1890ff;
      }
      
      .progress-circle-bar.success {
        stroke: #52c41a;
      }
      
      .progress-circle-bar.error {
        stroke: #ff4d4f;
      }
      
      .progress-circle-bar.warning {
        stroke: #faad14;
      }
      
      .progress-circle-text {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        font-size: 14px;
        color: #666;
        text-align: center;
      }
    `);
    
    this._shadowRoot.appendChild(style);
    
    if (this.type === 'circle') {
      this.renderCircleProgress();
    } else {
      this.renderLineProgress();
    }
  }
  
  private renderLineProgress() {
    const container = document.createElement('div');
    container.className = 'progress-container';
    
    const progressLine = document.createElement('div');
    progressLine.className = `progress-line ${this.size}`;
    
    const progressBar = document.createElement('div');
    progressBar.className = `progress-bar ${this.status}`;
    progressBar.style.width = `${this.percent}%`;
    
    progressLine.appendChild(progressBar);
    container.appendChild(progressLine);
    
    if (this.showInfo) {
      const info = document.createElement('span');
      info.className = 'progress-info';
      info.textContent = `${this.percent}%`;
      container.appendChild(info);
    }
    
    this._shadowRoot.appendChild(container);
  }
  
  private renderCircleProgress() {
    const size = 120;
    const strokeWidth = 6;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (this.percent / 100) * circumference;
    
    const container = document.createElement('div');
    container.className = 'progress-circle';
    container.style.width = `${size}px`;
    container.style.height = `${size}px`;
    
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', size.toString());
    svg.setAttribute('height', size.toString());
    
    // 背景圆
    const bgCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    bgCircle.setAttribute('class', 'progress-circle-bg');
    bgCircle.setAttribute('cx', (size / 2).toString());
    bgCircle.setAttribute('cy', (size / 2).toString());
    bgCircle.setAttribute('r', radius.toString());
    
    // 进度圆
    const progressCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    progressCircle.setAttribute('class', `progress-circle-bar ${this.status}`);
    progressCircle.setAttribute('cx', (size / 2).toString());
    progressCircle.setAttribute('cy', (size / 2).toString());
    progressCircle.setAttribute('r', radius.toString());
    progressCircle.style.strokeDasharray = circumference.toString();
    progressCircle.style.strokeDashoffset = offset.toString();
    
    svg.appendChild(bgCircle);
    svg.appendChild(progressCircle);
    container.appendChild(svg);
    
    if (this.showInfo) {
      const text = document.createElement('div');
      text.className = 'progress-circle-text';
      text.textContent = `${this.percent}%`;
      container.appendChild(text);
    }
    
    this._shadowRoot.appendChild(container);
  }
}

customElements.define('vray-progress', VrayProgress);