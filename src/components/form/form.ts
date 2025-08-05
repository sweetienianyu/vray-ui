import { BaseElement } from '../../core/base-element.js';

// 表单字段验证规则接口
interface ValidationRule {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  validator?: (value: any) => boolean | string;
  message?: string;
}

// 表单字段接口
interface FormField {
  name: string;
  value: any;
  rules?: ValidationRule[];
  element?: HTMLElement;
}

// 表单验证结果接口
interface ValidationResult {
  valid: boolean;
  errors: { [key: string]: string[] };
}

export class VrayForm extends BaseElement {
  static get observedAttributes() {
    return ['layout', 'label-width', 'disabled', 'readonly'];
  }

  private _fields: Map<string, FormField> = new Map();
  private _formElement!: HTMLFormElement;

  get layout() {
    return this.getAttribute('layout') || 'vertical';
  }

  set layout(value: string) {
    this.setAttributeSafe('layout', value);
  }

  get labelWidth() {
    return this.getAttribute('label-width') || '100px';
  }

  set labelWidth(value: string) {
    this.setAttributeSafe('label-width', value);
  }

  get disabled() {
    return this.hasAttribute('disabled');
  }

  set disabled(value: boolean) {
    this.setBooleanAttribute('disabled', value);
    this._updateFieldsDisabled();
  }

  get readonly() {
    return this.hasAttribute('readonly');
  }

  set readonly(value: boolean) {
    this.setBooleanAttribute('readonly', value);
    this._updateFieldsReadonly();
  }

  protected render() {
    this._shadowRoot.innerHTML = '';
    
    const style = this.createStyle(`
      :host {
        display: block;
        width: 100%;
      }
      
      .form-container {
        width: 100%;
      }
      
      .form-item {
        margin-bottom: 16px;
        position: relative;
      }
      
      .form-item.horizontal {
        display: flex;
        align-items: flex-start;
        gap: 12px;
      }
      
      .form-item.vertical {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      
      .form-label {
        font-size: 14px;
        font-weight: 500;
        color: #374151;
        line-height: 1.5;
      }
      
      .form-label.required::after {
        content: '*';
        color: #ef4444;
        margin-left: 4px;
      }
      
      .horizontal .form-label {
        flex-shrink: 0;
        padding-top: 8px;
      }
      
      .form-content {
        flex: 1;
        min-width: 0;
      }
      
      .form-error {
        color: #ef4444;
        font-size: 12px;
        margin-top: 4px;
        line-height: 1.4;
      }
      
      .form-help {
        color: #6b7280;
        font-size: 12px;
        margin-top: 4px;
        line-height: 1.4;
      }
      
      .form-actions {
        margin-top: 24px;
        display: flex;
        gap: 12px;
        justify-content: flex-end;
      }
      
      .form-actions.left {
        justify-content: flex-start;
      }
      
      .form-actions.center {
        justify-content: center;
      }
      
      /* 禁用状态 */
      :host([disabled]) .form-container {
        opacity: 0.6;
        pointer-events: none;
      }
      
      /* 只读状态 */
      :host([readonly]) .form-container {
        opacity: 0.8;
      }
    `);

    this._formElement = document.createElement('form');
    this._formElement.className = 'form-container';
    this._formElement.noValidate = true;

    // 创建插槽容器
    const slot = document.createElement('slot');
    this._formElement.appendChild(slot);

    this._shadowRoot.appendChild(style);
    this._shadowRoot.appendChild(this._formElement);
  }

  protected addEventListeners() {
    if (this._formElement) {
      this._formElement.addEventListener('submit', this._handleSubmit);
      this._formElement.addEventListener('reset', this._handleReset);
    }
    
    // 监听表单字段变化
    this.addEventListener('vray-change', this._handleFieldChange);
    this.addEventListener('vray-input', this._handleFieldInput);
  }

  protected removeEventListeners() {
    if (this._formElement) {
      this._formElement.removeEventListener('submit', this._handleSubmit);
      this._formElement.removeEventListener('reset', this._handleReset);
    }
    
    this.removeEventListener('vray-change', this._handleFieldChange);
    this.removeEventListener('vray-input', this._handleFieldInput);
  }

  // 注册表单字段
  registerField(name: string, element: HTMLElement, rules?: ValidationRule[]) {
    const field: FormField = {
      name,
      value: this._getFieldValue(element),
      rules: rules || [],
      element
    };
    
    this._fields.set(name, field);
    
    // 如果表单是禁用或只读状态，更新字段状态
    if (this.disabled) {
      this._setFieldDisabled(element, true);
    }
    if (this.readonly) {
      this._setFieldReadonly(element, true);
    }
  }

  // 注销表单字段
  unregisterField(name: string) {
    this._fields.delete(name);
  }

  // 获取表单数据
  getFormData(): { [key: string]: any } {
    const data: { [key: string]: any } = {};
    
    this._fields.forEach((field, name) => {
      if (field.element) {
        data[name] = this._getFieldValue(field.element);
      }
    });
    
    return data;
  }

  // 设置表单数据
  setFormData(data: { [key: string]: any }) {
    Object.entries(data).forEach(([name, value]) => {
      const field = this._fields.get(name);
      if (field && field.element) {
        this._setFieldValue(field.element, value);
      }
    });
  }

  // 验证表单
  validate(): ValidationResult {
    const errors: { [key: string]: string[] } = {};
    let valid = true;

    this._fields.forEach((field, name) => {
      if (field.element && field.rules) {
        const fieldErrors = this._validateField(field);
        if (fieldErrors.length > 0) {
          errors[name] = fieldErrors;
          valid = false;
          this._showFieldError(field.element, fieldErrors[0]);
        } else {
          this._clearFieldError(field.element);
        }
      }
    });

    return { valid, errors };
  }

  // 验证单个字段
  validateField(name: string): string[] {
    const field = this._fields.get(name);
    if (!field || !field.element) {
      return [];
    }

    const errors = this._validateField(field);
    if (errors.length > 0) {
      this._showFieldError(field.element, errors[0]);
    } else {
      this._clearFieldError(field.element);
    }

    return errors;
  }

  // 清除验证错误
  clearValidation() {
    this._fields.forEach((field) => {
      if (field.element) {
        this._clearFieldError(field.element);
      }
    });
  }

  // 重置表单
  reset() {
    this._formElement.reset();
    this.clearValidation();
    this.emit('vray-reset');
  }

  // 提交表单
  submit() {
    const validation = this.validate();
    const formData = this.getFormData();
    
    this.emit('vray-submit', {
      valid: validation.valid,
      errors: validation.errors,
      data: formData
    });
    
    return validation.valid;
  }

  private _handleSubmit = (event: Event) => {
    event.preventDefault();
    this.submit();
  };

  private _handleReset = (event: Event) => {
    this.clearValidation();
    this.emit('vray-reset');
  };

  private _handleFieldChange = (event: Event) => {
    const customEvent = event as CustomEvent;
    const target = customEvent.target as HTMLElement;
    const fieldName = this._getFieldName(target);
    
    if (fieldName) {
      const field = this._fields.get(fieldName);
      if (field) {
        field.value = this._getFieldValue(target);
        // 实时验证
        this.validateField(fieldName);
      }
    }
  };

  private _handleFieldInput = (event: Event) => {
    const customEvent = event as CustomEvent;
    const target = customEvent.target as HTMLElement;
    const fieldName = this._getFieldName(target);
    
    if (fieldName) {
      const field = this._fields.get(fieldName);
      if (field) {
        field.value = this._getFieldValue(target);
      }
    }
  };

  private _validateField(field: FormField): string[] {
    const errors: string[] = [];
    const value = this._getFieldValue(field.element!);
    
    if (field.rules) {
      for (const rule of field.rules) {
        if (rule.required && (!value || value.toString().trim() === '')) {
          errors.push(rule.message || '此字段为必填项');
          break;
        }
        
        if (value && rule.minLength && value.toString().length < rule.minLength) {
          errors.push(rule.message || `最少需要${rule.minLength}个字符`);
        }
        
        if (value && rule.maxLength && value.toString().length > rule.maxLength) {
          errors.push(rule.message || `最多允许${rule.maxLength}个字符`);
        }
        
        if (value && rule.pattern && !rule.pattern.test(value.toString())) {
          errors.push(rule.message || '格式不正确');
        }
        
        if (rule.validator) {
          const result = rule.validator(value);
          if (result !== true) {
            errors.push(typeof result === 'string' ? result : (rule.message || '验证失败'));
          }
        }
      }
    }
    
    return errors;
  }

  private _getFieldValue(element: HTMLElement): any {
    if ('value' in element) {
      return (element as any).value;
    }
    if ('checked' in element) {
      return (element as any).checked;
    }
    return element.textContent || '';
  }

  private _setFieldValue(element: HTMLElement, value: any) {
    if ('value' in element) {
      (element as any).value = value;
    } else if ('checked' in element) {
      (element as any).checked = value;
    }
  }

  private _getFieldName(element: HTMLElement): string | null {
    // 查找最近的带有name属性的元素
    let current: HTMLElement | null = element;
    while (current && current !== this) {
      if (current.hasAttribute('name')) {
        return current.getAttribute('name');
      }
      current = current.parentElement;
    }
    return null;
  }

  private _setFieldDisabled(element: HTMLElement, disabled: boolean) {
    if ('disabled' in element) {
      (element as any).disabled = disabled;
    }
  }

  private _setFieldReadonly(element: HTMLElement, readonly: boolean) {
    if ('readonly' in element) {
      (element as any).readonly = readonly;
    }
  }

  private _updateFieldsDisabled() {
    this._fields.forEach((field) => {
      if (field.element) {
        this._setFieldDisabled(field.element, this.disabled);
      }
    });
  }

  private _updateFieldsReadonly() {
    this._fields.forEach((field) => {
      if (field.element) {
        this._setFieldReadonly(field.element, this.readonly);
      }
    });
  }

  private _showFieldError(element: HTMLElement, message: string) {
    // 查找或创建错误提示元素
    const formItem = this._findFormItem(element);
    if (formItem) {
      let errorElement = formItem.querySelector('.form-error') as HTMLElement;
      if (!errorElement) {
        errorElement = document.createElement('div');
        errorElement.className = 'form-error';
        formItem.appendChild(errorElement);
      }
      errorElement.textContent = message;
      errorElement.style.display = 'block';
    }
  }

  private _clearFieldError(element: HTMLElement) {
    const formItem = this._findFormItem(element);
    if (formItem) {
      const errorElement = formItem.querySelector('.form-error') as HTMLElement;
      if (errorElement) {
        errorElement.style.display = 'none';
      }
    }
  }

  private _findFormItem(element: HTMLElement): HTMLElement | null {
    let current: HTMLElement | null = element;
    while (current && current !== this) {
      if (current.classList.contains('form-item')) {
        return current;
      }
      current = current.parentElement;
    }
    return null;
  }
}

// 表单项组件
export class VrayFormItem extends BaseElement {
  static get observedAttributes() {
    return ['label', 'required', 'help', 'name', 'rules'];
  }

  private _form: VrayForm | null = null;

  get label() {
    return this.getAttribute('label') || '';
  }

  set label(value: string) {
    this.setAttributeSafe('label', value);
  }

  get required() {
    return this.hasAttribute('required');
  }

  set required(value: boolean) {
    this.setBooleanAttribute('required', value);
  }

  get help() {
    return this.getAttribute('help') || '';
  }

  set help(value: string) {
    this.setAttributeSafe('help', value);
  }

  get name() {
    return this.getAttribute('name') || '';
  }

  set name(value: string) {
    this.setAttributeSafe('name', value);
  }

  get rules(): ValidationRule[] {
    const rulesAttr = this.getAttribute('rules');
    if (rulesAttr) {
      try {
        return JSON.parse(rulesAttr);
      } catch {
        return [];
      }
    }
    return [];
  }

  set rules(value: ValidationRule[]) {
    this.setAttributeSafe('rules', JSON.stringify(value));
  }

  connectedCallback() {
    super.connectedCallback();
    this._form = this.closest('vray-form') as VrayForm;
    
    // 注册到表单
    if (this._form && this.name) {
      const fieldElement = this.querySelector('[name]') as HTMLElement;
      if (fieldElement) {
        const rules = this.rules;
        if (this.required) {
          rules.unshift({ required: true });
        }
        this._form.registerField(this.name, fieldElement, rules);
      }
    }
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this._form && this.name) {
      this._form.unregisterField(this.name);
    }
  }

  protected render() {
    this._shadowRoot.innerHTML = '';
    
    const style = this.createStyle(`
      :host {
        display: block;
        margin-bottom: 16px;
      }
      
      .form-item {
        position: relative;
      }
      
      .form-item.horizontal {
        display: flex;
        align-items: flex-start;
        gap: 12px;
      }
      
      .form-item.vertical {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      
      .form-label {
        font-size: 14px;
        font-weight: 500;
        color: #374151;
        line-height: 1.5;
      }
      
      .form-label.required::after {
        content: '*';
        color: #ef4444;
        margin-left: 4px;
      }
      
      .horizontal .form-label {
        flex-shrink: 0;
        padding-top: 8px;
        width: var(--label-width, 100px);
      }
      
      .form-content {
        flex: 1;
        min-width: 0;
      }
      
      .form-help {
        color: #6b7280;
        font-size: 12px;
        margin-top: 4px;
        line-height: 1.4;
      }
    `);

    const container = document.createElement('div');
    container.className = `form-item ${this._getFormLayout()}`;

    if (this.label) {
      const label = document.createElement('label');
      label.className = `form-label ${this.required ? 'required' : ''}`;
      label.textContent = this.label;
      container.appendChild(label);
    }

    const content = document.createElement('div');
    content.className = 'form-content';
    
    const slot = document.createElement('slot');
    content.appendChild(slot);
    
    if (this.help) {
      const help = document.createElement('div');
      help.className = 'form-help';
      help.textContent = this.help;
      content.appendChild(help);
    }
    
    container.appendChild(content);

    this._shadowRoot.appendChild(style);
    this._shadowRoot.appendChild(container);
  }

  private _getFormLayout(): string {
    if (this._form) {
      return this._form.layout;
    }
    return 'vertical';
  }
}

customElements.define('vray-form', VrayForm);
customElements.define('vray-form-item', VrayFormItem);