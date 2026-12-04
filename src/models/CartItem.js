/**
 * CartItem.js
 * Đại diện cho một dòng sản phẩm trong giỏ hàng với tính Đóng gói (Encapsulation).
 */
(function (ns) {
  class CartItem {
    /**
     * @param {ThePlape.Models.Product} product
     * @param {number} quantity
     */
    constructor(product, quantity = 1) {
      this.product = product;
      this._quantity = Math.max(1, Math.floor(Number(quantity) || 1));
    }

    get quantity() {
      return this._quantity;
    }

    setQuantity(qty) {
      const parsed = Math.floor(Number(qty) || 0);
      this._quantity = Math.max(0, parsed);
    }

    increment(step = 1) {
      this._quantity += Math.max(1, Math.floor(step));
    }

    decrement(step = 1) {
      this._quantity = Math.max(0, this._quantity - Math.max(1, Math.floor(step)));
    }

    getSubtotal() {
      return this.product.price * this._quantity;
    }

    getFormattedSubtotal() {
      return ns.Utils.formatCurrency(this.getSubtotal());
    }

    toJSON() {
      return {
        productId: this.product.id,
        name: this.product.name,
        unitPrice: this.product.price,
        quantity: this._quantity,
        subtotal: this.getSubtotal()
      };
    }
  }

  ns.Models.CartItem = CartItem;
})(window.ThePlape);

