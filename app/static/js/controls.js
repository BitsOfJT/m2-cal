(function () {
  function syncAmountInputs(source) {
    var form = document.getElementById("controls");
    if (!form) return;
    var range = form.querySelector('input[type="range"][data-amount]');
    var number = form.querySelector('input[type="number"][name="amount"]');
    if (!range || !number) return;
    if (source === range) {
      number.value = range.value;
      number.dispatchEvent(new Event("input", { bubbles: true }));
    }
    if (source === number) range.value = number.value;
  }

  function guardLastSeries(event) {
    var form = document.getElementById("controls");
    if (!form) return;
    var boxes = form.querySelectorAll('input[type="checkbox"][name="series"]');
    var checked = Array.prototype.filter.call(boxes, function (box) {
      return box.checked;
    });
    if (checked.length === 0) {
      event.target.checked = true;
      event.preventDefault();
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    var form = document.getElementById("controls");
    if (!form) return;

    var range = form.querySelector('input[type="range"][data-amount]');
    var number = form.querySelector('input[type="number"][name="amount"]');
    if (range && number) {
      range.addEventListener("input", function () {
        syncAmountInputs(range);
      });
      number.addEventListener("input", function () {
        syncAmountInputs(number);
      });
      number.addEventListener("change", function () {
        syncAmountInputs(number);
      });
    }

    form.querySelectorAll('input[type="checkbox"][name="series"]').forEach(
      function (box) {
        box.addEventListener("click", guardLastSeries);
      }
    );
  });
})();
