import { BaseElement } from '../../core/base-element.js';

interface TableColumn {
  key: string;
  title: string;
  width?: string;
  align?: 'left' | 'center' | 'right';
  sortable?: boolean;
  render?: (value: any, row: any, index: number) => string;
}

interface TableData {
  [key: string]: any;
}

// 继承自BaseElement基类的表格组件
export class VrayTable extends BaseElement {
  static get observedAttributes() {
    return ['striped', 'bordered', 'hoverable', 'size', 'loading'];
  }

  private _columns: TableColumn[] = [];
  private _data: TableData[] = [];
  private _sortColumn: string | null = null;
  private _sortDirection: 'asc' | 'desc' = 'asc';

  get striped() {
    return this.hasAttribute('striped');
  }

  set striped(value: boolean) {
    this.setBooleanAttribute('striped', value);
  }

  get bordered() {
    return this.hasAttribute('bordered');
  }

  set bordered(value: boolean) {
    this.setBooleanAttribute('bordered', value);
  }

  get hoverable() {
    return this.hasAttribute('hoverable');
  }

  set hoverable(value: boolean) {
    this.setBooleanAttribute('hoverable', value);
  }

  get size() {
    return this.getAttribute('size') || 'md';
  }

  set size(value: string) {
    this.setAttributeSafe('size', value);
  }

  get loading() {
    return this.hasAttribute('loading');
  }

  set loading(value: boolean) {
    this.setBooleanAttribute('loading', value);
  }

  setColumns(columns: TableColumn[]) {
    this._columns = columns;
    if (this._isConnected) {
      this.render();
    }
  }

  setData(data: TableData[]) {
    this._data = data;
    if (this._isConnected) {
      this.render();
    }
  }

  // 完全删除这个方法
  // private scheduleRender() {
  //   if (this._isConnected) {
  //     this.render();
  //   }
  // }

  protected render() {
    this._shadowRoot.innerHTML = '';
    
    const style = this.createStyle(`
      :host {
        display: block;
        width: 100%;
        overflow-x: auto;
      }
      
      .table-container {
        position: relative;
        width: 100%;
      }
      
      .table {
        width: 100%;
        border-collapse: collapse;
        background-color: white;
        font-size: 14px;
      }
      
      .table th,
      .table td {
        padding: 12px;
        text-align: left;
        border-bottom: 1px solid #e5e7eb;
        vertical-align: middle;
      }
      
      .table th {
        background-color: #f9fafb;
        font-weight: 600;
        color: #374151;
        position: sticky;
        top: 0;
        z-index: 1;
      }
      
      .table td {
        color: #6b7280;
      }
      
      /* Size variants */
      :host([size="sm"]) .table th,
      :host([size="sm"]) .table td {
        padding: 8px;
        font-size: 12px;
      }
      
      :host([size="lg"]) .table th,
      :host([size="lg"]) .table td {
        padding: 16px;
        font-size: 16px;
      }
      
      /* Striped */
      :host([striped]) .table tbody tr:nth-child(even) {
        background-color: #f9fafb;
      }
      
      /* Bordered */
      :host([bordered]) .table,
      :host([bordered]) .table th,
      :host([bordered]) .table td {
        border: 1px solid #e5e7eb;
      }
      
      /* Hoverable */
      :host([hoverable]) .table tbody tr:hover {
        background-color: #f3f4f6;
      }
      
      /* Sortable columns */
      .sortable {
        cursor: pointer;
        user-select: none;
        position: relative;
      }
      
      .sortable:hover {
        background-color: #f3f4f6;
      }
      
      .sort-icon {
        display: inline-block;
        margin-left: 4px;
        font-size: 12px;
        color: #9ca3af;
      }
      
      .sort-icon.active {
        color: #3b82f6;
      }
      
      /* Text alignment */
      .text-left { text-align: left; }
      .text-center { text-align: center; }
      .text-right { text-align: right; }
      
      /* Loading state */
      .loading-overlay {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background-color: rgba(255, 255, 255, 0.8);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 2;
      }
      
      .loading-spinner {
        width: 32px;
        height: 32px;
        border: 3px solid #e5e7eb;
        border-top: 3px solid #3b82f6;
        border-radius: 50%;
        animation: spin 1s linear infinite;
      }
      
      @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
      
      /* Empty state */
      .empty-state {
        text-align: center;
        padding: 48px 24px;
        color: #9ca3af;
      }
    `);

    const container = document.createElement('div');
    container.className = 'table-container';

    if (this.loading) {
      const loadingOverlay = document.createElement('div');
      loadingOverlay.className = 'loading-overlay';
      const spinner = document.createElement('div');
      spinner.className = 'loading-spinner';
      loadingOverlay.appendChild(spinner);
      container.appendChild(loadingOverlay);
    }

    const table = document.createElement('table');
    table.className = 'table';

    // Create header
    if (this._columns.length > 0) {
      const thead = document.createElement('thead');
      const headerRow = document.createElement('tr');

      this._columns.forEach(column => {
        const th = document.createElement('th');
        th.textContent = column.title;
        
        if (column.width) {
          th.style.width = column.width;
        }
        
        if (column.align) {
          th.className = `text-${column.align}`;
        }
        
        if (column.sortable) {
          th.className += ' sortable';
          th.addEventListener('click', () => this.handleSort(column.key));
          
          const sortIcon = document.createElement('span');
          sortIcon.className = 'sort-icon';
          
          if (this._sortColumn === column.key) {
            sortIcon.className += ' active';
            sortIcon.textContent = this._sortDirection === 'asc' ? '↑' : '↓';
          } else {
            sortIcon.textContent = '↕';
          }
          
          th.appendChild(sortIcon);
        }
        
        headerRow.appendChild(th);
      });

      thead.appendChild(headerRow);
      table.appendChild(thead);
    }

    // Create body
    const tbody = document.createElement('tbody');
    
    if (this._data.length === 0) {
      const emptyRow = document.createElement('tr');
      const emptyCell = document.createElement('td');
      emptyCell.colSpan = this._columns.length || 1;
      emptyCell.className = 'empty-state';
      emptyCell.textContent = '暂无数据';
      emptyRow.appendChild(emptyCell);
      tbody.appendChild(emptyRow);
    } else {
      this._data.forEach((row, rowIndex) => {
        const tr = document.createElement('tr');
        
        this._columns.forEach(column => {
          const td = document.createElement('td');
          
          if (column.align) {
            td.className = `text-${column.align}`;
          }
          
          let cellContent = row[column.key];
          
          if (column.render) {
            cellContent = column.render(cellContent, row, rowIndex);
          }
          
          if (typeof cellContent === 'string') {
            td.innerHTML = cellContent;
          } else {
            td.textContent = String(cellContent || '');
          }
          
          tr.appendChild(td);
        });
        
        tbody.appendChild(tr);
      });
    }

    table.appendChild(tbody);
    container.appendChild(table);
    
    this._shadowRoot.appendChild(style);
    this._shadowRoot.appendChild(container);
  }

  private handleSort(columnKey: string) {
    if (this._sortColumn === columnKey) {
      this._sortDirection = this._sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this._sortColumn = columnKey;
      this._sortDirection = 'asc';
    }

    this._data.sort((a, b) => {
      const aValue = a[columnKey];
      const bValue = b[columnKey];
      
      let comparison = 0;
      
      if (aValue < bValue) {
        comparison = -1;
      } else if (aValue > bValue) {
        comparison = 1;
      }
      
      return this._sortDirection === 'desc' ? -comparison : comparison;
    });

    this.render();
    
    // 触发排序事件
    this.emit('vray-sort', {
      column: columnKey,
      direction: this._sortDirection,
      data: this._data
    });
  }

  protected addEventListeners() {
    // 事件监听器在render方法中直接绑定
  }

  protected removeEventListeners() {
    // 清理在render中绑定的事件监听器
  }
}

customElements.define('vray-table', VrayTable);