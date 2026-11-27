<script>
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('.form-grid label').forEach(function (label) {
    var marker = label.querySelector('.required-mark');
    var input = label.querySelector('input, select, textarea');
    if (marker && input && marker.nextElementSibling === input) {
      var textNode = Array.from(label.childNodes).find(function (node) {
        return node.nodeType === Node.TEXT_NODE && node.textValue.trim();
      });
      if (textNode) {
        marker.remove();
        textNode.parentNode.insertBefore(marker, textNode.nextSibling);
      }
    }
  });
});
</script>
