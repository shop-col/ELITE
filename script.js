const WHATSAPP_NUMBER = "96176648215";
const MAX_QTY = 12;
let cart = [];
let discount = 0;
let locationURL = "";

// Slider Logic
let currentSlide = 0;
const slides = document.querySelectorAll(".slide");
setInterval(() => {
  slides[currentSlide].classList.remove("active");
  currentSlide = (currentSlide + 1) % slides.length;
  slides[currentSlide].classList.add("active");
}, 3000);

function init() {
  const container = document.getElementById("product-container");
  products.forEach((p) => {
    container.innerHTML += `
                <div class="product-card reveal" data-category="${p.cat}">
                    <div class="product-image-container mb-4">
                        <img src="${p.img}" class="w-full h-full object-cover">
                    </div>
                    <div class="flex-1 flex flex-col text-right">
                        <h3 class="font-bold text-xs uppercase mb-1 tracking-wider">${p.name}</h3>
                        <p class="text-xl font-bold mb-4 text-black">$ ${p.price}</p>
                        <div class="flex items-center gap-2 mt-auto">
                            <div class="qty-controls">
                                <button id="add-${p.id}" onclick="updateQty('${p.id}', 1, '${p.name}', ${p.price})" class="qty-btn font-bold">+</button>
                                <span id="qty-${p.id}" class="text-sm font-bold w-6 text-center">0</span>
                                <button onclick="updateQty('${p.id}', -1, '${p.name}', ${p.price})" class="qty-btn font-bold">-</button>
                            </div>
                            <button onclick="openDetails('${p.name}', '${p.desc}', ${p.price})" class="w-11 h-11 bg-black text-white rounded-xl flex items-center justify-center">
                                <i class="fa-solid fa-info text-[10px]"></i>
                            </button>
                        </div>
                    </div>
                </div>`;
  });
  handleReveal();
}

function getLocation() {
  const locText = document.getElementById("location-text");
  locText.innerText = "جاري جلب الموقع...";
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        locationURL = `https://www.google.com/maps?q=${position.coords.latitude},${position.coords.longitude}`;
        locText.innerText = "تم حفظ الموقع بنجاح ✅";
      },
      () => {
        locText.innerText = "تعذر جلب الموقع. يرجى تفعيل GPS";
      },
    );
  } else {
    locText.innerText = "المتصفح لا يدعم تحديد الموقع";
  }
}

function updateQty(pid, delta, name, price) {
  let item = cart.find((i) => i.id === pid);
  if (delta === 1) {
    if (item) {
      if (item.qty < MAX_QTY) {
        item.qty += 1;
        shakeCart();
      } else {
        showMaxToast();
        return;
      }
    } else {
      cart.push({ id: pid, name, price, qty: 1 });
      shakeCart();
    }
  } else if (item) {
    item.qty -= 1;
    if (item.qty === 0) cart = cart.filter((i) => i.id !== pid);
  }
  const label = document.getElementById(`qty-${pid}`);
  if (label) label.innerText = cart.find((i) => i.id === pid)?.qty || 0;
  const addBtn = document.getElementById(`add-${pid}`);
  const cur = cart.find((i) => i.id === pid);
  if (cur && cur.qty >= MAX_QTY) {
    if (addBtn) addBtn.disabled = true;
  } else {
    if (addBtn) addBtn.disabled = false;
  }
  updateUI();
}

function updateUI() {
  const list = document.getElementById("cart-list");
  let total = 0,
    count = 0;
  list.innerHTML = cart.length
    ? ""
    : '<p class="text-center py-20 text-gray-300 text-xs font-bold">السلة فارغة</p>';
  cart.forEach((item) => {
    total += item.price * item.qty;
    count += item.qty;
    list.innerHTML += `
                <div class="flex justify-between items-center bg-gray-50 p-5 rounded-[1.5rem] border border-gray-100">
                    <div class="flex-1 text-right">
                        <h4 class="font-bold text-xs uppercase mb-1">${item.name}</h4>
                        <p class="text-[10px] text-gray-400 font-bold">$${item.price}</p>
                    </div>
                    <div class="flex items-center gap-3 bg-white px-3 py-1.5 rounded-xl border border-gray-100 mx-3">
                        <button ${item.qty >= MAX_QTY ? "disabled" : ""} onclick="updateQty('${item.id}', 1, '${item.name}', ${item.price})" class="text-lg font-bold text-black disabled:opacity-20">+</button>
                        <span class="text-xs font-bold w-4 text-center">${item.qty}</span>
                        <button onclick="updateQty('${item.id}', -1, '${item.name}', ${item.price})" class="text-lg font-bold text-black">-</button>
                    </div>
                    <span class="font-bold text-sm min-w-[55px] text-left">$${item.price * item.qty}</span>
                </div>`;
  });
  document.getElementById("cart-count").innerText = count;
  const final = total - total * (discount / 100);
  document.getElementById("final-total").innerText = `$ ${final.toFixed(0)}`;
}

function showMaxToast() {
  const t = document.getElementById("toast");
  t.style.display = "block";
  setTimeout(() => {
    t.style.display = "none";
  }, 2000);
}

function shakeCart() {
  const icon = document.getElementById("cart-icon-container");
  icon.classList.remove("shake-active");
  void icon.offsetWidth;
  icon.classList.add("shake-active");
}

function handleReveal() {
  document.querySelectorAll(".reveal").forEach((el) => {
    if (el.getBoundingClientRect().top < window.innerHeight - 50)
      el.classList.add("active");
  });
}
window.addEventListener("scroll", handleReveal);

function toggleCart() {
  document.getElementById("cart-drawer").classList.toggle("translate-x-full");
}
function openDetails(n, d, p) {
  document.getElementById("m-title").innerText = n;
  document.getElementById("m-desc").innerText = d;
  document.getElementById("m-price").innerText = `$ ${p}`;
  document.getElementById("modal").classList.remove("hidden");
  document.getElementById("modal").classList.add("flex");
}
function closeDetails() {
  document.getElementById("modal").classList.add("hidden");
}
function scrollToProducts() {
  document.getElementById("store-start").scrollIntoView({ behavior: "smooth" });
}

function checkout() {
  if (!cart.length) return;
  let msg = "👑 *طلب جديد من L'ÉLITE* 👑\n\n";
  cart.forEach(
    (i) => (msg += `• ${i.name} [x${i.qty}] = $${i.price * i.qty}\n`),
  );
  msg += `\n💰 *الإجمالي النهائي: ${document.getElementById("final-total").innerText}*`;
  const notes = document.getElementById("order-notes").value;
  if (notes) msg += `\n📝 *ملاحظة:* ${notes}`;
  if (locationURL) msg += `\n📍 *موقع التوصيل:* ${locationURL}`;
  window.open(
    `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`,
    "_blank",
  );
}

function filterProducts(cat, e) {
  document.querySelectorAll(".tab-btn").forEach((b) => {
    b.classList.remove("active", "border-black", "text-black");
    b.classList.add("text-gray-400");
  });
  e.target.classList.add("active", "border-black", "text-black");
  document.querySelectorAll(".product-card").forEach((card) => {
    card.style.display =
      cat === "all" || card.dataset.category === cat ? "flex" : "none";
  });
}

window.onload = init;
