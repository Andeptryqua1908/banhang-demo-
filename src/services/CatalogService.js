/**
 * CatalogService.js
 * Dịch vụ quản lý danh mục sản phẩm (lọc theo loại, tìm theo ID, thống kê).
 */
(function (ns) {
  class CatalogService {
    /**
     * @param {ThePlape.Models.Product[]} products
     */
    constructor(products = []) {
      this._products = products;
      this._productMap = new Map(products.map((p) => [p.id, p]));
    }

    getAll() {
      return [...this._products];
    }

    getById(id) {
      return this._productMap.get(id) || null;
    }

    /**
     * Lọc danh mục theo loại: 'all' | 'single' | 'combo'
     * @param {string} category
     */
    getByCategory(category = 'all') {
      if (category === 'all') return this.getAll();
      return this._products.filter((p) => p.category === category);
    }

    getCountByCategory(category = 'all') {
      return this.getByCategory(category).length;
    }
  }

  ns.Services.CatalogService = CatalogService;
})(window.ThePlape);

