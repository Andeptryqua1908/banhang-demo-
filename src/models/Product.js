/**
 * Product.js
 * Định nghĩa lớp Product (vật phẩm lẻ) và lớp con ComboProduct (combo ưu đãi)
 * thể hiện tính Kế thừa (Inheritance) và Đa hình (Polymorphism).
 */
(function (ns) {
  class Product {
    /**
     * @param {Object} config
     * @param {string} config.id
     * @param {string} config.name
     * @param {number} config.price
     * @param {string} config.category - 'single' | 'combo'
     * @param {string} config.shortDesc
     * @param {string} [config.imageUrl] - Đường dẫn ảnh thật (để trống sẽ hiển thị khung chờ thiết kế)
     * @param {string} [config.iconType] - Loại minh họa SVG khi đang chờ ảnh design
     * @param {string} [config.tag] - Nhãn nổi bật (VD: "Yêu thích", "Tiết kiệm")
     * @param {boolean} [config.featured]
     */
    constructor({
      id,
      name,
      price,
      category = 'single',
      shortDesc = '',
      imageUrl = '',
      iconType = 'gift',
      tag = '',
      featured = false
    }) {
      this.id = id;
      this.name = name;
      this.price = Number(price);
      this.category = category;
      this.shortDesc = shortDesc;
      this.imageUrl = imageUrl;
      this.iconType = iconType;
      this.tag = tag;
      this.featured = featured;
    }

    getFormattedPrice() {
      return ns.Utils.formatCurrency(this.price);
    }

    getCategoryLabel() {
      return 'Vật phẩm lẻ';
    }

    isCombo() {
      return false;
    }

    /**
     * Trả về danh sách thành phần chi tiết (lớp con ComboProduct sẽ ghi đè)
     * @returns {string[]}
     */
    getIncludedItems() {
      return [];
    }

    /**
     * Trả về số tiền tiết kiệm được (nếu có)
     * @returns {number}
     */
    getSavings() {
      return 0;
    }
  }

  class ComboProduct extends Product {
    /**
     * @param {Object} config
     * @param {string[]} config.items - Danh sách vật phẩm bên trong combo
     * @param {number} [config.originalValue] - Tổng giá trị nếu mua lẻ
     */
    constructor(config) {
      super({ ...config, category: 'combo' });
      this.items = Array.isArray(config.items) ? config.items : [];
      this.originalValue = Number(config.originalValue || this.price);
    }

    getCategoryLabel() {
      return 'Combo gây quỹ';
    }

    isCombo() {
      return true;
    }

    getIncludedItems() {
      return this.items;
    }

    getSavings() {
      return Math.max(0, this.originalValue - this.price);
    }
  }

  ns.Models.Product = Product;
  ns.Models.ComboProduct = ComboProduct;
})(window.ThePlape);

