// Legacy jQuery dashboard. All UI updates are imperative DOM manipulation
// driven by event handlers — the canonical "it grew" pattern that becomes
// hard to maintain. The MIGRATION_PLAN.md describes how this maps onto
// React state.

$(function () {
  var products = [
    { id: "p1", name: "Aurora Hoodie",    category: "apparel", price: 79,  stock: 12 },
    { id: "p2", name: "Stratos Sneakers", category: "apparel", price: 129, stock: 0  },
    { id: "p3", name: "Aether Headphones",category: "audio",   price: 199, stock: 7  },
    { id: "p4", name: "Echo Speaker",     category: "audio",   price: 119, stock: 3  },
    { id: "p5", name: "Lumen Lamp",       category: "home",    price: 99,  stock: 14 },
    { id: "p6", name: "Solace Throw",     category: "home",    price: 69,  stock: 0  },
    { id: "p7", name: "Tide Bottle",      category: "home",    price: 28,  stock: 22 },
    { id: "p8", name: "Glide Keyboard",   category: "audio",   price: 159, stock: 4  }
  ];

  // Pretend each product had 3–18 units sold; we'll compute revenue from that.
  var SOLD = { p1: 18, p2: 0, p3: 12, p4: 5, p5: 9, p6: 2, p7: 14, p8: 6 };

  var state = { filter: "all", search: "" };

  function visible() {
    var q = state.search.toLowerCase();
    return products.filter(function (p) {
      var matchCat = state.filter === "all" || p.category === state.filter;
      var matchQ = !q || p.name.toLowerCase().indexOf(q) !== -1;
      return matchCat && matchQ;
    });
  }

  function render() {
    var list = visible();
    var $list = $("#product-list").empty();
    list.forEach(function (p) {
      var $li = $("<li/>").addClass("product").toggleClass("out", p.stock === 0);
      $li.append($("<span/>").addClass("category").text(p.category));
      $li.append($("<span/>").addClass("name").text(p.name));
      $li.append($("<span/>").addClass("stock").text(p.stock === 0 ? "Out of stock" : p.stock + " in stock"));
      $li.append($("<span/>").addClass("price").text("$" + p.price));
      $list.append($li);
    });
    $("#empty").prop("hidden", list.length !== 0);

    // Stats
    $('[data-stat="total"] .value').text(list.length);
    var revenue = list.reduce(function (s, p) { return s + (SOLD[p.id] || 0) * p.price; }, 0);
    $('[data-stat="revenue"] .value').text("$" + revenue.toLocaleString());
    var top = list.slice().sort(function (a, b) { return (SOLD[b.id] || 0) - (SOLD[a.id] || 0); })[0];
    $('[data-stat="bestseller"] .value').text(top ? top.name : "—");
  }

  // Wire up events
  $(".filter").on("click", function () {
    $(".filter").removeClass("active");
    $(this).addClass("active");
    state.filter = $(this).data("filter");
    render();
  });

  $("#search").on("input", function () {
    state.search = this.value;
    render();
  });

  render();
});
