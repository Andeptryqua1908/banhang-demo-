/**
 * TimelineEvent.js
 * Lớp đại diện cho các mốc thời gian quan trọng của Gian hàng gây quỹ.
 */
(function (ns) {
  class TimelineEvent {
    constructor({ id, dateLabel, title, description, badge, isoDate, highlight = false }) {
      this.id = id;
      this.dateLabel = dateLabel;
      this.title = title;
      this.description = description;
      this.badge = badge;
      this.isoDate = isoDate;
      this.highlight = highlight;
    }
  }

  ns.Models.TimelineEvent = TimelineEvent;
})(window.ThePlape);

