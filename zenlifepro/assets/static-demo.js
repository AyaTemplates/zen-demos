/**
 * Static Demo Interactivity
 * Replaces WooCommerce AJAX, cart/checkout, forms and search with local, localStorage-based functionality.
 */
(function() {
    'use strict';

    // Base URL of this demo (folder that contains /assets/static-demo.js)
    var BASE = (function() {
        var s = document.currentScript || document.querySelector('script[src*="static-demo.js"]');
        var src = s ? s.src : '';
        return src.replace(/assets\/static-demo\.js.*$/, '');
    })();
    var CART_KEY = 'demo_cart_' + BASE.replace(/[^a-z0-9]/gi, '_');

    var pageIndex = [
        { title: "2 Columns", url: "2-columns/index.html" },
        { title: "January 10, 2024", url: "2024/01/10/index.html" },
        { title: "Lorem Ipsum Dolor Sit Amet", url: "2024/01/10/lorem-ipsum-dolor-sit-amet/index.html" },
        { title: "Cicero", url: "2024/01/24/cicero/index.html" },
        { title: "January 24, 2024", url: "2024/01/24/index.html" },
        { title: "January 2024", url: "2024/01/index.html" },
        { title: "February 4, 2024", url: "2024/02/04/index.html" },
        { title: "Sample Post", url: "2024/02/04/sample-post/index.html" },
        { title: "A Collection of Textile", url: "2024/02/25/a-collection-of-textile/index.html" },
        { title: "February 25, 2024", url: "2024/02/25/index.html" },
        { title: "February 2024", url: "2024/02/index.html" },
        { title: "March 1, 2024", url: "2024/03/01/index.html" },
        { title: "The Quick Brown Fox", url: "2024/03/01/the-quick-brown-fox/index.html" },
        { title: "March 25, 2024", url: "2024/03/25/index.html" },
        { title: "Nullam Dictum Felis", url: "2024/03/25/nullam-dictum-felis/index.html" },
        { title: "Aenean Imperdiet", url: "2024/03/30/aenean-imperdiet/index.html" },
        { title: "March 30, 2024", url: "2024/03/30/index.html" },
        { title: "Hello World!", url: "2024/03/31/hello-world-2/index.html" },
        { title: "March 31, 2024", url: "2024/03/31/index.html" },
        { title: "March 2024", url: "2024/03/index.html" },
        { title: "April 1, 2024", url: "2024/04/01/index.html" },
        { title: "No One Rejects", url: "2024/04/01/no-one-rejects/index.html" },
        { title: "Aenean Vulputate", url: "2024/04/10/aenean-vulputate/index.html" },
        { title: "April 10, 2024", url: "2024/04/10/index.html" },
        { title: "April 2024", url: "2024/04/index.html" },
        { title: "3 Columns", url: "3-columns/index.html" },
        { title: "4 Columns", url: "4-columns/index.html" },
        { title: "About Us Page 1", url: "about-us-page-1/index.html" },
        { title: "About Us Page 2", url: "about-us-page-2/index.html" },
        { title: "Animation Block", url: "animation-block/index.html" },
        { title: "ZenTemplates", url: "author/tishozen/index.html" },
        { title: "ZenTemplates", url: "author/tishozen/page/2/index.html" },
        { title: "Blog Grid 2 Cols", url: "blog-grid-2-cols/index.html" },
        { title: "Blog Grid 2 Cols", url: "blog-grid-2-cols/page/2/index.html" },
        { title: "Blog Grid 3 Cols", url: "blog-grid-3-cols/index.html" },
        { title: "Blog Grid 3 Cols", url: "blog-grid-3-cols/page/2/index.html" },
        { title: "Blog Grid 4 Cols", url: "blog-grid-4-cols/index.html" },
        { title: "Blog Grid 4 Cols", url: "blog-grid-4-cols/page/2/index.html" },
        { title: "Blog Large Image Full Width", url: "blog-large-image-full-width/index.html" },
        { title: "Blog Large Image Full Width", url: "blog-large-image-full-width/page/2/index.html" },
        { title: "Blog Large Image Left Sidebar", url: "blog-large-image-left-sidebar/index.html" },
        { title: "Blog Large Image Left Sidebar", url: "blog-large-image-left-sidebar/page/2/index.html" },
        { title: "Blog Large Image Right Sidebar", url: "blog-large-image-right-sidebar/index.html" },
        { title: "Blog Large Image Right Sidebar", url: "blog-large-image-right-sidebar/page/2/index.html" },
        { title: "Blog", url: "blog/index.html" },
        { title: "Blog", url: "blog/page/2/index.html" },
        { title: "Cart", url: "cart/index.html" },
        { title: "Aliquam", url: "category/aliquam/index.html" },
        { title: "Cicero", url: "category/cicero/index.html" },
        { title: "Lorem ipsum", url: "category/lorem-ipsum/index.html" },
        { title: "Uncategorized", url: "category/uncategorized/index.html" },
        { title: "Checkout", url: "checkout/index.html" },
        { title: "Company Name", url: "client/company-name/index.html" },
        { title: "zenlifepro-premium-wordpress-theme-project-image7", url: "client/company-name/zenlifepro-premium-wordpress-theme-project-image7/index.html" },
        { title: "Dinoco", url: "client/dinoco/index.html" },
        { title: "zenlifepro-premium-wordpress-theme-project-image4", url: "client/dinoco/zenlifepro-premium-wordpress-theme-project-image4/index.html" },
        { title: "Dunder Mifflin", url: "client/dunder-mifflin/index.html" },
        { title: "zenlifepro-premium-wordpress-theme-project-image3", url: "client/dunder-mifflin/zenlifepro-premium-wordpress-theme-project-image3/index.html" },
        { title: "Flint Tropics", url: "client/flint-tropics/index.html" },
        { title: "zenlifepro-premium-wordpress-theme-project-image2", url: "client/flint-tropics/zenlifepro-premium-wordpress-theme-project-image2/index.html" },
        { title: "Initech", url: "client/initech/index.html" },
        { title: "zenlifepro-premium-wordpress-theme-project-image1", url: "client/initech/zenlifepro-premium-wordpress-theme-project-image1/index.html" },
        { title: "Karate", url: "client/karate/index.html" },
        { title: "zenlifepro-premium-wordpress-theme-project-image6", url: "client/karate/zenlifepro-premium-wordpress-theme-project-image6/index.html" },
        { title: "Monsters", url: "client/monsters/index.html" },
        { title: "zenlifepro-premium-wordpress-theme-project-image8", url: "client/monsters/zenlifepro-premium-wordpress-theme-project-image8/index.html" },
        { title: "we", url: "client/we/index.html" },
        { title: "zenlifepro-premium-wordpress-theme-project-image9", url: "client/we/zenlifepro-premium-wordpress-theme-project-image9/index.html" },
        { title: "Contacts", url: "contacts/index.html" },
        { title: "Gallery", url: "gallery/index.html" },
        { title: "ZenLifePro Preview", url: "index.html" },
        { title: "Meet the Team 1", url: "meet-the-team-1/index.html" },
        { title: "Meet the Team 2", url: "meet-the-team-2/index.html" },
        { title: "Meet the Team 3", url: "meet-the-team-3/index.html" },
        { title: "Meet the Team 4", url: "meet-the-team-4/index.html" },
        { title: "Meet the Team 5", url: "meet-the-team-5/index.html" },
        { title: "ZenLifePro Preview", url: "page/2/index.html" },
        { title: "ZenLifePro Preview", url: "page/3/index.html" },
        { title: "ZenLifePro Preview", url: "page/4/index.html" },
        { title: "Partial Image Overlay Block", url: "partial-image-overlay-block/index.html" },
        { title: "Portfolio 1 Col", url: "portfolio-1-col/index.html" },
        { title: "Portfolio 2 Cols", url: "portfolio-2-cols/index.html" },
        { title: "Portfolio 3 Cols", url: "portfolio-3-cols/index.html" },
        { title: "Portfolio 4 Cols", url: "portfolio-4-cols/index.html" },
        { title: "Hoodies", url: "product-category/clothing/hoodies/index.html" },
        { title: "Clothing", url: "product-category/clothing/index.html" },
        { title: "Clothing", url: "product-category/clothing/page/2/index.html" },
        { title: "T-shirts", url: "product-category/clothing/t-shirts/index.html" },
        { title: "Albums", url: "product-category/music/albums/index.html" },
        { title: "Music", url: "product-category/music/index.html" },
        { title: "Singles", url: "product-category/music/singles/index.html" },
        { title: "Posters", url: "product-category/posters/index.html" },
        { title: "Flying Ninja", url: "product/flying-ninja/index.html" },
        { title: "Happy Ninja", url: "product/happy-ninja-2/index.html" },
        { title: "Happy Ninja", url: "product/happy-ninja/index.html" },
        { title: "Ninja Silhouette", url: "product/ninja-silhouette-2/index.html" },
        { title: "Ninja Silhouette", url: "product/ninja-silhouette/index.html" },
        { title: "Patient Ninja", url: "product/patient-ninja/index.html" },
        { title: "Premium Quality", url: "product/premium-quality-2/index.html" },
        { title: "Premium Quality", url: "product/premium-quality/index.html" },
        { title: "Ship Your Idea", url: "product/ship-your-idea-2/index.html" },
        { title: "Ship Your Idea", url: "product/ship-your-idea-3/index.html" },
        { title: "Ship Your Idea", url: "product/ship-your-idea/index.html" },
        { title: "Woo Album #1", url: "product/woo-album-1/index.html" },
        { title: "Woo Album #2", url: "product/woo-album-2/index.html" },
        { title: "Woo Album #3", url: "product/woo-album-3/index.html" },
        { title: "Woo Album #4", url: "product/woo-album-4/index.html" },
        { title: "Woo Logo", url: "product/woo-logo-2/index.html" },
        { title: "Woo Logo", url: "product/woo-logo-3/index.html" },
        { title: "Woo Logo", url: "product/woo-logo/index.html" },
        { title: "Woo Ninja", url: "product/woo-ninja-2/index.html" },
        { title: "Woo Ninja", url: "product/woo-ninja-3/index.html" },
        { title: "Woo Ninja", url: "product/woo-ninja/index.html" },
        { title: "Woo Single #1", url: "product/woo-single-1/index.html" },
        { title: "Woo Single #2", url: "product/woo-single-2/index.html" },
        { title: "Art", url: "project-type/art/index.html" },
        { title: "Machine", url: "project-type/machine/index.html" },
        { title: "Real Estate", url: "project-type/real-estate/index.html" },
        { title: "Cletrac", url: "project/cletrac/index.html" },
        { title: "projects10-zenlifepro-premium-wordpress-theme", url: "project/cletrac/projects10-zenlifepro-premium-wordpress-theme/index.html" },
        { title: "Construction", url: "project/construction/index.html" },
        { title: "House", url: "project/house/index.html" },
        { title: "projects7-zenlifepro-premium-wordpress-theme", url: "project/house/projects7-zenlifepro-premium-wordpress-theme/index.html" },
        { title: "Mirror Bean", url: "project/mirror-bean/index.html" },
        { title: "projects9-zenlifepro-premium-wordpress-theme", url: "project/mirror-bean/projects9-zenlifepro-premium-wordpress-theme/index.html" },
        { title: "Ship", url: "project/ship/index.html" },
        { title: "projects8-zenlifepro-premium-wordpress-theme", url: "project/ship/projects8-zenlifepro-premium-wordpress-theme/index.html" },
        { title: "Skyscraper", url: "project/skyscraper/index.html" },
        { title: "projects4-zenlifepro-premium-wordpress-theme", url: "project/skyscraper/projects4-zenlifepro-premium-wordpress-theme/index.html" },
        { title: "Star Projector", url: "project/star-projector/index.html" },
        { title: "projects2-zenlifepro-premium-wordpress-theme", url: "project/star-projector/projects2-zenlifepro-premium-wordpress-theme/index.html" },
        { title: "Vizcaya", url: "project/vizcaya/index.html" },
        { title: "projects3-zenlifepro-premium-wordpress-theme", url: "project/vizcaya/projects3-zenlifepro-premium-wordpress-theme/index.html" },
        { title: "Wooden Head", url: "project/wooden-head/index.html" },
        { title: "Wooden Horse", url: "project/wooden-horse/index.html" },
        { title: "projects5-zenlifepro-premium-wordpress-theme", url: "project/wooden-horse/projects5-zenlifepro-premium-wordpress-theme/index.html" },
        { title: "Shop", url: "shop/index.html" },
        { title: "Shop", url: "shop/page/2/index.html" },
        { title: "Shop", url: "shop/page/3/index.html" },
        { title: "Sliders Blocks", url: "sliders-blocks/index.html" },
        { title: "aenean", url: "tag/aenean/index.html" },
        { title: "amet", url: "tag/amet/index.html" },
        { title: "cicero", url: "tag/cicero-2/index.html" },
        { title: "dolor", url: "tag/dolor/index.html" },
        { title: "eleifend", url: "tag/eleifend/index.html" },
        { title: "imperdiet", url: "tag/imperdiet/index.html" },
        { title: "ipsum", url: "tag/ipsum/index.html" },
        { title: "lorem", url: "tag/lorem/index.html" },
        { title: "nullam", url: "tag/nullam/index.html" },
        { title: "sit", url: "tag/sit/index.html" },
        { title: "tellus", url: "tag/tellus/index.html" },
        { title: "Barbara Jones", url: "teammember/barbara-jones/index.html" },
        { title: "David Johnson", url: "teammember/david-johnson/index.html" },
        { title: "Elizabeth Miller", url: "teammember/elizabeth-miller/index.html" },
        { title: "James Wilson", url: "teammember/james-wilson/index.html" },
        { title: "Jennifer Davis", url: "teammember/jennifer-davis/index.html" },
        { title: "John Smith", url: "teammember/john-smith/index.html" },
        { title: "Linda Brown", url: "teammember/linda-brown/index.html" },
        { title: "Mary Walker", url: "teammember/mary-walker/index.html" },
        { title: "Michael Moore", url: "teammember/michael-moore/index.html" },
        { title: "Patricia Anderson", url: "teammember/patricia-anderson/index.html" },
        { title: "Robert Williams", url: "teammember/robert-williams/index.html" },
        { title: "William Taylor", url: "teammember/william-taylor/index.html" },
        { title: "Eu Melius Neglegentur", url: "testimonial/eu-melius-neglegentur/index.html" },
        { title: "Lorem Ipsum Dolor", url: "testimonial/lorem-ipsum-dolor/index.html" },
        { title: "Melius tacimates", url: "testimonial/melius-tacimates/index.html" },
        { title: "Ne Pri Doming", url: "testimonial/ne-pri-doming/index.html" },
        { title: "Ne Vix Magna", url: "testimonial/ne-vix-magna/index.html" },
        { title: "Vel Vivendo Scaevola", url: "testimonial/vel-vivendo-scaevola/index.html" },
        { title: "Vis Molestie Vulputate", url: "testimonial/vis-molestie-vulputate/index.html" },
        { title: "Testimonials", url: "testimonials/index.html" },
        { title: "Text Over Image Block", url: "text-over-image-block/index.html" }
    ];

    // ========== HELPERS ==========
    function escapeHtml(text) {
        var div = document.createElement('div');
        div.textContent = text == null ? '' : String(text);
        return div.innerHTML;
    }
    var currencySymbol = (function() {
        var el = document.querySelector('.woocommerce-Price-currencySymbol');
        return el ? el.textContent.trim() : '$';
    })();
    function money(v) {
        return '<span class="woocommerce-Price-amount amount"><bdi><span class="woocommerce-Price-currencySymbol">' +
            escapeHtml(currencySymbol) + '</span>' + v.toFixed(2) + '</bdi></span>';
    }
    function parsePrice(el) {
        if (!el) return 0;
        return parseFloat(el.textContent.replace(/[^0-9.]/g, '')) || 0;
    }
    function priceIn(container) {
        if (!container) return 0;
        return parsePrice(container.querySelector('.price ins .amount, .price > .amount, .price .amount, .woocommerce-Price-amount, .wc-block-grid__product-price .amount'));
    }

    function showNotification(message, isError) {
        var existing = document.getElementById('static-demo-notification');
        if (existing) existing.remove();
        var div = document.createElement('div');
        div.id = 'static-demo-notification';
        div.style.cssText = 'position:fixed;top:20px;right:20px;z-index:999999;background:' + (isError ? '#c0392b' : '#4CAF50') +
            ';color:#fff;padding:15px 25px;border-radius:6px;font-size:14px;line-height:1.4;box-shadow:0 4px 12px rgba(0,0,0,0.3);transition:opacity 0.5s;max-width:360px;';
        div.innerHTML = message;
        document.body.appendChild(div);
        setTimeout(function() {
            div.style.opacity = '0';
            setTimeout(function() { div.remove(); }, 500);
        }, 3500);
    }

    // ========== CART (localStorage) ==========
    function getCart() {
        try { return JSON.parse(localStorage.getItem(CART_KEY) || '[]'); }
        catch (e) { return []; }
    }
    function saveCart(cart) {
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
        refreshCartUI();
    }
    function cartTotal(cart) {
        return cart.reduce(function(s, i) { return s + i.price * i.qty; }, 0);
    }
    function addToCart(item, qty) {
        qty = qty || 1;
        var cart = getCart(), found = false;
        cart.forEach(function(i) { if (i.id === item.id) { i.qty += qty; found = true; } });
        if (!found) { item.qty = qty; cart.push(item); }
        saveCart(cart);
        showNotification('&ldquo;' + escapeHtml(item.name) + '&rdquo; has been added to your cart. <a href="' + BASE + 'cart/index.html" style="color:#fff;text-decoration:underline;font-weight:bold;">View cart</a>');
    }

    function renderMiniCart() {
        var cart = getCart();
        document.querySelectorAll('.widget_shopping_cart_content').forEach(function(box) {
            if (!cart.length) {
                box.innerHTML = '<p class="woocommerce-mini-cart__empty-message">No products in the cart.</p>';
                return;
            }
            var html = '<ul class="woocommerce-mini-cart cart_list product_list_widget">';
            cart.forEach(function(item, idx) {
                html += '<li class="woocommerce-mini-cart-item mini_cart_item">' +
                    '<a href="#" class="remove remove_from_cart_button" data-cart-idx="' + idx + '" aria-label="Remove this item">&times;</a>' +
                    '<a href="' + escapeHtml(item.url || '#') + '">' + (item.image ? '<img src="' + escapeHtml(item.image) + '" alt="">' : '') + escapeHtml(item.name) + '</a>' +
                    '<span class="quantity">' + item.qty + ' &times; ' + money(item.price) + '</span></li>';
            });
            html += '</ul><p class="woocommerce-mini-cart__total total"><strong>Subtotal:</strong> ' + money(cartTotal(cart)) + '</p>' +
                '<p class="woocommerce-mini-cart__buttons buttons"><a href="' + BASE + 'cart/index.html" class="button wc-forward">View cart</a> ' +
                '<a href="' + BASE + 'checkout/index.html" class="button checkout wc-forward">Checkout</a></p>';
            box.innerHTML = html;
            box.querySelectorAll('.remove_from_cart_button').forEach(function(btn) {
                btn.addEventListener('click', function(e) {
                    e.preventDefault(); e.stopPropagation();
                    var c = getCart();
                    c.splice(parseInt(this.getAttribute('data-cart-idx'), 10), 1);
                    saveCart(c);
                });
            });
        });
        var count = cart.reduce(function(s, i) { return s + i.qty; }, 0);
        document.querySelectorAll('.cart-items-count, .cart-contents-count, .cart-count').forEach(function(el) { el.textContent = count; });
        document.querySelectorAll('.cart-contents-icon .woocommerce-Price-amount, .cart-contents .woocommerce-Price-amount').forEach(function(el) { el.outerHTML = money(cartTotal(cart)); });
    }

    // ---- Cart page: reuse the theme's own row markup as template ----
    var cartRowTpl = null, reviewRowTpl = null;

    function fillRow(row, item, idx) {
        var img = row.querySelector('.product-thumbnail img');
        if (img) { img.src = item.image || ''; img.removeAttribute('srcset'); img.alt = item.name; }
        row.querySelectorAll('.product-thumbnail a, .product-name a').forEach(function(a) { a.href = item.url || '#'; });
        var nameA = row.querySelector('.product-name a');
        if (nameA) nameA.textContent = item.name;
        else { var n = row.querySelector('.product-name'); if (n) n.textContent = item.name; }
        var price = row.querySelector('.product-price');
        if (price) price.innerHTML = money(item.price);
        var sub = row.querySelector('.product-subtotal');
        if (sub) sub.innerHTML = money(item.price * item.qty);
        var qty = row.querySelector('input.qty');
        if (qty) { qty.value = item.qty; qty.setAttribute('data-cart-idx', idx); qty.name = 'qty_' + idx; }
        var rm = row.querySelector('a.remove');
        if (rm) { rm.href = '#'; rm.setAttribute('data-cart-idx', idx); rm.setAttribute('aria-label', 'Remove ' + item.name + ' from cart'); }
    }

    function renderCartPage() {
        var form = document.querySelector('form.woocommerce-cart-form');
        if (!form && !cartRowTpl) return;
        var wrap = form ? form.closest('.woocommerce') : document.querySelector('.woocommerce');
        var cart = getCart();
        if (form && !cartRowTpl) {
            var r = form.querySelector('tr.cart_item');
            if (r) cartRowTpl = r.cloneNode(true);
        }
        if (!cart.length) {
            if (wrap) {
                wrap.innerHTML = '<div class="wc-empty-cart-message"><div class="cart-empty woocommerce-info" role="status">Your cart is currently empty.</div></div>' +
                    '<p class="return-to-shop"><a class="button wc-backward" href="' + BASE + 'shop/index.html">Return to shop</a></p>';
            }
            return;
        }
        if (!form || !cartRowTpl) return;
        var tbody = form.querySelector('tbody');
        tbody.querySelectorAll('tr.cart_item').forEach(function(r) { r.remove(); });
        var actionsRow = tbody.querySelector('td.actions') ? tbody.querySelector('td.actions').parentNode : null;
        cart.forEach(function(item, idx) {
            var row = cartRowTpl.cloneNode(true);
            fillRow(row, item, idx);
            tbody.insertBefore(row, actionsRow);
        });
        var total = cartTotal(cart);
        document.querySelectorAll('.cart_totals .cart-subtotal td, .cart_totals .order-total td').forEach(function(td) {
            td.innerHTML = td.parentNode.classList.contains('order-total') ? '<strong>' + money(total) + '</strong>' : money(total);
        });
    }

    function bindCartPage() {
        var form = document.querySelector('form.woocommerce-cart-form');
        if (!form) return;
        form.addEventListener('click', function(e) {
            var rm = e.target.closest('a.remove');
            if (!rm) return;
            e.preventDefault();
            var c = getCart();
            c.splice(parseInt(rm.getAttribute('data-cart-idx'), 10), 1);
            saveCart(c);
        });
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            var btn = e.submitter;
            if (btn && btn.name === 'apply_coupon') {
                showNotification('Coupons are not available in this demo.', true);
                return;
            }
            var c = getCart();
            form.querySelectorAll('input.qty').forEach(function(q) {
                var i = parseInt(q.getAttribute('data-cart-idx'), 10);
                if (c[i]) c[i].qty = Math.max(0, parseInt(q.value, 10) || 0);
            });
            saveCart(c.filter(function(i) { return i.qty > 0; }));
            showNotification('Cart updated.');
        });
    }

    // ---- Checkout page ----
    function renderCheckout() {
        var form = document.querySelector('form.woocommerce-checkout, form.checkout');
        if (!form) return;
        var cart = getCart();
        var wrap = form.closest('.woocommerce');
        if (!cart.length) {
            if (wrap && !document.getElementById('demo-order-received')) {
                wrap.innerHTML = '<div class="woocommerce-info" role="status">Your cart is currently empty. Checkout is not available while your cart is empty.</div>' +
                    '<p class="return-to-shop"><a class="button wc-backward" href="' + BASE + 'shop/index.html">Return to shop</a></p>';
            }
            return;
        }
        var table = form.querySelector('.woocommerce-checkout-review-order-table');
        if (table) {
            var tbody = table.querySelector('tbody');
            if (!reviewRowTpl) { var r = tbody.querySelector('tr.cart_item'); if (r) reviewRowTpl = r.cloneNode(true); }
            tbody.innerHTML = '';
            cart.forEach(function(item) {
                var row;
                if (reviewRowTpl) {
                    row = reviewRowTpl.cloneNode(true);
                    row.querySelector('.product-name').innerHTML = escapeHtml(item.name) + '&nbsp; <strong class="product-quantity">&times;&nbsp;' + item.qty + '</strong>';
                    row.querySelector('.product-total').innerHTML = money(item.price * item.qty);
                } else {
                    row = document.createElement('tr');
                    row.className = 'cart_item';
                    row.innerHTML = '<td class="product-name">' + escapeHtml(item.name) + ' <strong class="product-quantity">&times;&nbsp;' + item.qty + '</strong></td><td class="product-total">' + money(item.price * item.qty) + '</td>';
                }
                tbody.appendChild(row);
            });
            var total = cartTotal(cart);
            table.querySelectorAll('tfoot .cart-subtotal td, tfoot .order-total td').forEach(function(td) {
                td.innerHTML = td.parentNode.classList.contains('order-total') ? '<strong>' + money(total) + '</strong>' : money(total);
            });
        }
        // Demo payment method instead of "no available payment methods"
        var methods = form.querySelector('.wc_payment_methods');
        if (methods && !methods.querySelector('input[name="payment_method"]')) {
            methods.innerHTML =
                '<li class="wc_payment_method payment_method_cod"><input id="payment_method_cod" type="radio" class="input-radio" name="payment_method" value="cod" checked> ' +
                '<label for="payment_method_cod">Cash on delivery</label><div class="payment_box payment_method_cod"><p>Pay with cash upon delivery.</p></div></li>' +
                '<li class="wc_payment_method payment_method_bacs"><input id="payment_method_bacs" type="radio" class="input-radio" name="payment_method" value="bacs"> ' +
                '<label for="payment_method_bacs">Direct bank transfer</label><div class="payment_box payment_method_bacs" style="display:none"><p>Make your payment directly into our bank account. Your order will not be shipped until the funds have cleared.</p></div></li>';
            methods.addEventListener('change', function() {
                methods.querySelectorAll('.wc_payment_method').forEach(function(li) {
                    var box = li.querySelector('.payment_box');
                    if (box) box.style.display = li.querySelector('input').checked ? 'block' : 'none';
                });
            });
        }
        var placeOrder = form.querySelector('#place_order');
        if (!placeOrder) {
            var po = form.querySelector('.place-order');
            if (po) po.insertAdjacentHTML('beforeend', '<button type="submit" class="button alt" id="place_order" value="Place order">Place order</button>');
        }
        // Ship-to-different-address toggle (wc checkout.js is not loaded)
        var ship = form.querySelector('#ship-to-different-address-checkbox');
        var shipFields = form.querySelector('.shipping_address');
        if (ship && shipFields) {
            shipFields.style.display = ship.checked ? '' : 'none';
            ship.addEventListener('change', function() { shipFields.style.display = ship.checked ? '' : 'none'; });
        }
        // Create-account toggle
        var createAcc = form.querySelector('#createaccount');
        var accFields = form.querySelector('div.create-account');
        if (createAcc && accFields) {
            accFields.style.display = createAcc.checked ? '' : 'none';
            createAcc.addEventListener('change', function() { accFields.style.display = createAcc.checked ? '' : 'none'; });
        }
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            var missing = [];
            form.querySelectorAll('.validate-required').forEach(function(row) {
                if (row.closest('.shipping_address') && ship && !ship.checked) return;
                if (row.closest('div.create-account') && createAcc && !createAcc.checked) return;
                var f = row.querySelector('input, select, textarea');
                if (f && !f.value.trim()) { missing.push((row.querySelector('label') || {}).textContent || f.name); row.classList.add('woocommerce-invalid'); }
                else row.classList.remove('woocommerce-invalid');
            });
            if (missing.length) {
                showNotification('Please fill in the required fields: ' + escapeHtml(missing.map(function(m) { return m.replace(/\*|\(optional\)/g, '').trim(); }).join(', ')), true);
                return;
            }
            var c = getCart(), total = cartTotal(c);
            var orderNo = Math.floor(1000 + Math.random() * 9000);
            var rows = c.map(function(i) {
                return '<tr><td>' + escapeHtml(i.name) + ' &times; ' + i.qty + '</td><td>' + money(i.price * i.qty) + '</td></tr>';
            }).join('');
            localStorage.removeItem(CART_KEY);
            refreshCartUI();
            var target = form.closest('.woocommerce') || form.parentNode;
            target.innerHTML = '<div id="demo-order-received" class="woocommerce-order">' +
                '<p class="woocommerce-notice woocommerce-notice--success woocommerce-thankyou-order-received">Thank you. Your order has been received. (This is a demo site &mdash; no real order was placed.)</p>' +
                '<ul class="woocommerce-order-overview woocommerce-thankyou-order-details order_details">' +
                '<li class="woocommerce-order-overview__order order">Order number: <strong>' + orderNo + '</strong></li>' +
                '<li class="woocommerce-order-overview__date date">Date: <strong>' + new Date().toLocaleDateString() + '</strong></li>' +
                '<li class="woocommerce-order-overview__total total">Total: <strong>' + money(total) + '</strong></li></ul>' +
                '<h2 class="woocommerce-order-details__title">Order details</h2>' +
                '<table class="woocommerce-table woocommerce-table--order-details shop_table order_details"><thead><tr><th>Product</th><th>Total</th></tr></thead><tbody>' + rows +
                '</tbody><tfoot><tr><th>Total:</th><td>' + money(total) + '</td></tr></tfoot></table></div>';
            window.scrollTo(0, 0);
        });
    }

    function refreshCartUI() {
        renderMiniCart();
        renderCartPage();
    }

    // ========== SEARCH (local) ==========
    function handleSearch(query) {
        if (!query || !query.trim()) return;
        var q = query.trim().toLowerCase();
        var seenTitles = {};
        var results = pageIndex
            .filter(function(p) { return !/(^|\/)page\/\d+\//.test(p.url); })
            .filter(function(p) { return p.title.toLowerCase().indexOf(q) !== -1; })
            .filter(function(p) { if (seenTitles[p.title]) return false; seenTitles[p.title] = 1; return true; });
        var old = document.getElementById('static-demo-search');
        if (old) old.remove();
        var ov = document.createElement('div');
        ov.id = 'static-demo-search';
        ov.style.cssText = 'position:fixed;inset:0;z-index:999998;background:rgba(0,0,0,.55);display:flex;align-items:flex-start;justify-content:center;padding:8vh 16px;';
        var html = '<div style="background:#fff;color:#222;max-width:560px;width:100%;max-height:80vh;overflow:auto;border-radius:8px;padding:24px 28px;box-shadow:0 10px 40px rgba(0,0,0,.35);font-size:15px;">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;"><strong style="font-size:18px;">Search results for &ldquo;' + escapeHtml(query) + '&rdquo;</strong>' +
            '<a href="#" data-close style="font-size:26px;line-height:1;text-decoration:none;color:#666;">&times;</a></div>';
        if (!results.length) html += '<p style="margin:0;">Sorry, nothing matched your search terms.</p>';
        else {
            html += '<ul style="list-style:none;margin:0;padding:0;">';
            results.slice(0, 50).forEach(function(r) {
                html += '<li style="padding:8px 0;border-bottom:1px solid #eee;"><a href="' + BASE + r.url + '" style="color:inherit;">' + escapeHtml(r.title) + '</a></li>';
            });
            html += '</ul>';
        }
        ov.innerHTML = html + '</div>';
        ov.addEventListener('click', function(e) {
            if (e.target === ov || e.target.hasAttribute('data-close')) { e.preventDefault(); ov.remove(); }
        });
        document.body.appendChild(ov);
    }

    // ========== INIT ==========
    function productFromContainer(btn) {
        var c = btn.closest('.product, .wc-block-grid__product, li, .item');
        var name = (btn.getAttribute('aria-label') || '').replace(/^Add to cart:\s*/i, '').replace(/^Add\s+/i, '').replace(/\s+to your cart$/i, '').replace(/["“”]/g, '');
        if (!name && c) {
            var t = c.querySelector('.woocommerce-loop-product__title, .wc-block-grid__product-title, h2, h3');
            if (t) name = t.textContent.trim();
        }
        var price = parseFloat(btn.getAttribute('data-price')) || priceIn(c);
        var img = c ? c.querySelector('img') : null;
        var link = c ? c.querySelector('a[href]:not(.add_to_cart_button):not([href="#"])') : null;
        return {
            id: btn.getAttribute('data-product_id') || name,
            name: name || 'Product',
            price: price,
            image: img ? img.src : '',
            url: link ? link.href : ''
        };
    }

    function init() {
        // Notices captured from the live site when the cart/checkout pages were exported
        document.querySelectorAll('.woocommerce-notices-wrapper .woocommerce-message, .woocommerce-notices-wrapper .woocommerce-error').forEach(function(n) { n.remove(); });

        // Checkout: "Have a coupon?" / "Returning customer?" toggles (wc checkout.js is not loaded)
        [['.showcoupon', 'form.checkout_coupon'], ['.showlogin', 'form.woocommerce-form-login']].forEach(function(p) {
            document.querySelectorAll(p[0]).forEach(function(link) {
                link.addEventListener('click', function(e) {
                    e.preventDefault();
                    var f = document.querySelector(p[1]);
                    if (f) f.style.display = (f.style.display === 'none' || getComputedStyle(f).display === 'none') ? 'block' : 'none';
                });
            });
        });
        document.querySelectorAll('form.checkout_coupon').forEach(function(f) {
            f.addEventListener('submit', function(e) { e.preventDefault(); e.stopImmediatePropagation(); showNotification('Coupons are not available in this demo.', true); });
        });

        refreshCartUI();
        bindCartPage();
        renderCheckout();

        // Search forms
        document.querySelectorAll('form').forEach(function(form) {
            var s = form.querySelector('input[name="s"]');
            if (!s) return;
            form.setAttribute('action', '#');
            form.addEventListener('submit', function(e) { e.preventDefault(); handleSearch(s.value); });
        });

        // Add to cart buttons on listings
        document.addEventListener('click', function(e) {
            var btn = e.target.closest('.add_to_cart_button, .ajax_add_to_cart');
            if (!btn) return;
            var href = btn.getAttribute('href') || '#';
            if (href !== '#' && !btn.classList.contains('ajax_add_to_cart')) return; // variable products -> product page
            e.preventDefault();
            e.stopPropagation();
            addToCart(productFromContainer(btn), 1);
            btn.classList.add('added');
        }, true);

        // Single product add to cart
        document.querySelectorAll('form.cart').forEach(function(form) {
            form.setAttribute('action', '#');
            form.addEventListener('submit', function(e) {
                e.preventDefault();
                var btn = form.querySelector('.single_add_to_cart_button');
                if (btn && btn.classList.contains('disabled')) {
                    showNotification('Please select some product options before adding this product to your cart.', true);
                    return;
                }
                var titleEl = document.querySelector('.product_title') || document.querySelector('.product .entry-title') || document.querySelector('.entry-title') || document.querySelector('h1');
                var name = titleEl ? titleEl.textContent.trim() : 'Product';
                var summary = form.closest('.summary, .entry-summary') || document;
                var vPrice = form.querySelector('.woocommerce-variation-price .amount');
                var price = vPrice ? parsePrice(vPrice) : priceIn(summary.querySelector ? summary : document);
                if (!price) price = parsePrice(document.querySelector('.summary .price ins .amount, .summary .price .amount, .price .amount'));
                var variation = [];
                form.querySelectorAll('.variations select').forEach(function(s) { if (s.value) variation.push(s.options[s.selectedIndex].text); });
                var imgEl = document.querySelector('.woocommerce-product-gallery__image img, .woocommerce-product-gallery img, .product .wp-post-image');
                var qtyEl = form.querySelector('input[name="quantity"]');
                var qty = qtyEl ? Math.max(1, parseInt(qtyEl.value, 10) || 1) : 1;
                var vid = form.querySelector('input[name="variation_id"]');
                addToCart({
                    id: (btn && btn.value ? btn.value : name) + (vid && vid.value ? '-' + vid.value : ''),
                    name: name + (variation.length ? ' - ' + variation.join(', ') : ''),
                    price: price,
                    image: imgEl ? imgEl.src : '',
                    url: location.href.split('#')[0]
                }, qty);
            });
        });

        // Generic forms: contact, newsletter, comments, login/register, etc.
        document.querySelectorAll('form').forEach(function(form) {
            if (form.querySelector('input[name="s"]') || form.matches('form.cart, form.woocommerce-cart-form, form.checkout, form.woocommerce-checkout')) return;
            var action = form.getAttribute('action') || '';
            if (/^(https?:)?\/\//.test(action) && action.indexOf(location.host) === -1) return; // external (e.g. PayPal, Mailchimp) - leave as is
            form.addEventListener('submit', function(e) {
                e.preventDefault();
                var msg = 'Thank you! Your message has been received. (This is a demo site)';
                if (form.matches('#commentform, .comment-form') || form.closest('#review_form')) msg = 'Thank you for your comment! (This is a demo site)';
                else if (form.matches('.woocommerce-form-login, .login, .woocommerce-form-register, .register, .lost_reset_password')) msg = 'Accounts are not available in this demo site.';
                else if (form.querySelector('input[type="email"]') && form.querySelectorAll('input:not([type="hidden"]):not([type="submit"])').length <= 2) msg = 'Thank you for subscribing! (This is a demo site)';
                showNotification(msg);
                form.reset();
            });
        });

        // Chatbot (if present)
        var chatWindow = document.getElementById('tishonator-chatbot-window');
        var chatMessages = chatWindow ? chatWindow.querySelector('.tishonator-chatbot-messages') : null;
        var chatInput = chatWindow ? chatWindow.querySelector('input[type="text"], textarea') : null;
        var chatForm = chatWindow ? chatWindow.querySelector('form') : null;
        if (chatForm && chatInput && chatMessages) {
            chatForm.addEventListener('submit', function(e) {
                e.preventDefault();
                var msg = chatInput.value.trim();
                if (!msg) return;
                chatMessages.insertAdjacentHTML('beforeend', '<div class="tishonator-chatbot-message tishonator-chatbot-message-user"><div class="tishonator-chatbot-message-content">' + escapeHtml(msg) + '</div></div>');
                chatInput.value = '';
                setTimeout(function() {
                    chatMessages.insertAdjacentHTML('beforeend', '<div class="tishonator-chatbot-message tishonator-chatbot-message-bot"><div class="tishonator-chatbot-message-content">Thanks for your message! This is a static demo, so the assistant is not available here.</div></div>');
                    chatMessages.scrollTop = chatMessages.scrollHeight;
                }, 500);
            });
        }

        // Dead links ("#") pointing to removed dynamic pages should not jump to top
        document.querySelectorAll('a[href="#"]').forEach(function(a) {
            if (a.closest('.add_to_cart_button, .remove, [data-toggle], [data-bs-toggle]') || a.hasAttribute('data-toggle') || a.hasAttribute('data-bs-toggle')) return;
            if (a.onclick || a.getAttribute('role') === 'button') return;
            a.addEventListener('click', function(e) { if (a.getAttribute('href') === '#') e.preventDefault(); });
        });

        // Keep cart in sync across tabs
        window.addEventListener('storage', function(e) { if (e.key === CART_KEY) refreshCartUI(); });
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
