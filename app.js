(function () {
  "use strict";

  const STORAGE_KEY = "eczanevakti_artvin_v2";
  const DAY_NAMES = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];

  // Uygulama durumu
  const state = {
    mode: "pharmacies", // "pharmacies" | "products"
    pharmacies: [],
    products: window.ECZANE_DATA.products,
    useSimulatedTime: false,
    simDay: new Date().getDay(),
    simTime: toHHMM(new Date()),
    pharmacySearch: "",
    districtFilter: "all",
    pharmacyStatusFilter: "all",
    productSearch: "",
    categoryFilter: "all",
    onlyInStockOpen: false,
    selectedProductId: window.ECZANE_DATA.products[0].id,
    activeModalPharmacyId: null,
    modalInvSearch: ""
  };

  // DOM Referansları
  const els = {
    currentTimeLabel: document.getElementById("currentTimeLabel"),
    currentDayLabel: document.getElementById("currentDayLabel"),
    liveDot: document.getElementById("liveDot"),
    toggleSimulatorBtn: document.getElementById("toggleSimulatorBtn"),
    simulatorBar: document.getElementById("simulatorBar"),
    simDaySelect: document.getElementById("simDaySelect"),
    simTimeInput: document.getElementById("simTimeInput"),
    resetLiveTimeBtn: document.getElementById("resetLiveTimeBtn"),

    statOpenCount: document.getElementById("statOpenCount"),
    statDutyCount: document.getElementById("statDutyCount"),
    statClosedCount: document.getElementById("statClosedCount"),
    statProductCount: document.getElementById("statProductCount"),

    modeTabs: document.querySelectorAll(".mode-tab"),
    pharmaciesSection: document.getElementById("pharmaciesSection"),
    productsSection: document.getElementById("productsSection"),

    pharmacySearchInput: document.getElementById("pharmacySearchInput"),
    districtFilter: document.getElementById("districtFilter"),
    pharmacyStatusFilter: document.getElementById("pharmacyStatusFilter"),
    pharmacyGrid: document.getElementById("pharmacyGrid"),
    mapPinsLayer: document.getElementById("mapPinsLayer"),

    productSearchInput: document.getElementById("productSearchInput"),
    categoryFilter: document.getElementById("categoryFilter"),
    onlyInStockOpenCheck: document.getElementById("onlyInStockOpenCheck"),
    productCatalog: document.getElementById("productCatalog"),
    productAvailabilityPanel: document.getElementById("productAvailabilityPanel"),

    pharmacyModalBackdrop: document.getElementById("pharmacyModalBackdrop"),
    pharmacyModalBody: document.getElementById("pharmacyModalBody"),
    closePharmacyModal: document.getElementById("closePharmacyModal"),

    openAdminBtn: document.getElementById("openAdminBtn"),
    adminModalBackdrop: document.getElementById("adminModalBackdrop"),
    closeAdminModal: document.getElementById("closeAdminModal"),
    doneAdminBtn: document.getElementById("doneAdminBtn"),
    resetDemoDataBtn: document.getElementById("resetDemoDataBtn"),
    adminPharmacySelect: document.getElementById("adminPharmacySelect"),
    adminDutyBox: document.getElementById("adminDutyBox"),
    adminProductList: document.getElementById("adminProductList")
  };

  // Yardımcı Zaman Fonksiyonları
  function toHHMM(date) {
    const h = String(date.getHours()).padStart(2, "0");
    const m = String(date.getMinutes()).padStart(2, "0");
    return `${h}:${m}`;
  }

  function timeToMinutes(hhmm) {
    const [h, m] = hhmm.split(":").map(Number);
    return h * 60 + m;
  }

  function formatDuration(totalMinutes) {
    const hrs = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    if (hrs > 0 && mins > 0) return `${hrs} sa ${mins} dk`;
    if (hrs > 0) return `${hrs} sa`;
    return `${mins} dk`;
  }

  function getEffectiveNow() {
    if (state.useSimulatedTime) {
      return {
        dayIndex: Number(state.simDay),
        timeStr: state.simTime || "12:00",
        minutes: timeToMinutes(state.simTime || "12:00"),
        isSimulated: true
      };
    }
    const now = new Date();
    const timeStr = toHHMM(now);
    return {
      dayIndex: now.getDay(),
      timeStr,
      minutes: timeToMinutes(timeStr),
      isSimulated: false
    };
  }

  // Eczanenin seçili gün ve saatteki açık/kapalı/nöbetçi durumunu hesaplar
  function evaluatePharmacyStatus(pharmacy, nowInfo) {
    const { dayIndex, minutes } = nowInfo;
    const yesterdayIndex = (dayIndex + 6) % 7;
    const todaySched = pharmacy.schedule[dayIndex];
    const isDutyToday = pharmacy.dutyDays.includes(dayIndex);
    const wasDutyYesterday = pharmacy.dutyDays.includes(yesterdayIndex);

    // 1. Dün nöbetçiyse ve saat 08:30'dan küçükse nöbet devam ediyor
    if (wasDutyYesterday && minutes < timeToMinutes("08:30")) {
      const remaining = timeToMinutes("08:30") - minutes;
      return {
        code: "duty",
        isOpen: true,
        isDuty: true,
        badgeLabel: "Nöbetçi • Açık",
        badgeClass: "badge-duty",
        pinClass: "pin-duty",
        headline: `Dünkü nöbet 08:30'a kadar sürüyor (${formatDuration(remaining)} kaldı)`,
        todayHoursText: `${DAY_NAMES[yesterdayIndex]} nöbeti (08:30'a kadar)`
      };
    }

    // 2. Bugün nöbetçiyse (Pazar günü ise 08:30'dan itibaren, hafta içi/cumartesi ise açılış saatinden itibaren ertesi sabah 08:30'a kadar)
    const dutyStartMin = todaySched ? timeToMinutes(todaySched.open) : timeToMinutes("08:30");
    if (isDutyToday && minutes >= dutyStartMin) {
      return {
        code: "duty",
        isOpen: true,
        isDuty: true,
        badgeLabel: "Nöbetçi • 24 Saat",
        badgeClass: "badge-duty",
        pinClass: "pin-duty",
        headline: "Bugün nöbetçi — ertesi sabah 08:30'a kadar kesintisiz açık",
        todayHoursText: `${todaySched ? todaySched.open : "08:30"} – Ertesi gün 08:30 (Nöbetçi)`
      };
    }

    // 3. Normal mesai kontrolü
    if (todaySched) {
      const openMin = timeToMinutes(todaySched.open);
      const closeMin = timeToMinutes(todaySched.close);

      if (minutes >= openMin && minutes < closeMin) {
        const remaining = closeMin - minutes;
        if (remaining <= 45) {
          return {
            code: "closing",
            isOpen: true,
            isDuty: false,
            badgeLabel: "Kapanmak Üzere",
            badgeClass: "badge-closing",
            pinClass: "pin-closing",
            headline: `Kapanmasına ${formatDuration(remaining)} kaldı (${todaySched.close})`,
            todayHoursText: `Bugün: ${todaySched.open} – ${todaySched.close}`
          };
        }
        return {
          code: "open",
          isOpen: true,
          isDuty: false,
          badgeLabel: "Şu An Açık",
          badgeClass: "badge-open",
          pinClass: "pin-open",
          headline: `${todaySched.close}'a kadar açık (${formatDuration(remaining)} kaldı)`,
          todayHoursText: `Bugün: ${todaySched.open} – ${todaySched.close}`
        };
      }

      if (minutes < openMin) {
        const untilOpen = openMin - minutes;
        return {
          code: "closed",
          isOpen: false,
          isDuty: isDutyToday,
          badgeLabel: "Kapalı",
          badgeClass: "badge-closed",
          pinClass: "pin-closed",
          headline: `Bugün ${todaySched.open}'da açılacak (${formatDuration(untilOpen)} sonra)`,
          todayHoursText: `Bugün: ${todaySched.open} – ${todaySched.close}`
        };
      }
    }

    // 4. Kapalıysa bir sonraki açılış zamanını bul
    const nextOpen = findNextOpening(pharmacy, dayIndex);
    return {
      code: "closed",
      isOpen: false,
      isDuty: false,
      badgeLabel: "Kapalı",
      badgeClass: "badge-closed",
      pinClass: "pin-closed",
      headline: nextOpen,
      todayHoursText: todaySched ? `Bugün: ${todaySched.open} – ${todaySched.close}` : "Pazar (Normal mesai yok)"
    };
  }

  function findNextOpening(pharmacy, fromDayIndex) {
    for (let offset = 1; offset <= 7; offset++) {
      const checkDay = (fromDayIndex + offset) % 7;
      const sched = pharmacy.schedule[checkDay];
      const duty = pharmacy.dutyDays.includes(checkDay);
      if (sched || duty) {
        const openTime = sched ? sched.open : "08:30";
        const dayPrefix = offset === 1 ? "Yarın" : DAY_NAMES[checkDay];
        return `${dayPrefix} ${openTime}'da açılır`;
      }
    }
    return "Çalışma saati bilgisi yok";
  }

  // Stok durumu yardımcıları
  function getStockMeta(invEntry) {
    const qty = invEntry ? invEntry.qty : 0;
    if (qty <= 0) {
      return {
        status: "out",
        label: "Tükendi / Yok",
        chipClass: "out-stock",
        restockText: invEntry && invEntry.restock ? `Tahmini geliş: ${invEntry.restock}` : "Tedarik bekleniyor"
      };
    }
    if (qty <= 3) {
      return {
        status: "low",
        label: `Kritik Stok (${qty} adet)`,
        chipClass: "low-stock",
        restockText: null
      };
    }
    return {
      status: "in",
      label: `Stokta Var (${qty} adet)`,
      chipClass: "in-stock",
      restockText: null
    };
  }

  // LocalStorage Yükleme / Kaydetme
  function loadStateData() {
    const base = JSON.parse(JSON.stringify(window.ECZANE_DATA.pharmacies));
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        state.pharmacies = base;
        return;
      }
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length === base.length) {
        state.pharmacies = parsed;
      } else {
        state.pharmacies = base;
      }
    } catch (_) {
      state.pharmacies = base;
    }
  }

  function saveStateData() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.pharmacies));
    } catch (_) {
      // Depolama doluysa sessiz geç
    }
  }

  // Filtre seçeneklerini doldur
  function populateFilterOptions() {
    const districts = Array.from(new Set(state.pharmacies.map((p) => p.district))).sort();
    districts.forEach((d) => {
      const opt = document.createElement("option");
      opt.value = d;
      opt.textContent = d;
      els.districtFilter.appendChild(opt);
    });

    const categories = Array.from(new Set(state.products.map((p) => p.category))).sort();
    categories.forEach((c) => {
      const opt = document.createElement("option");
      opt.value = c;
      opt.textContent = c;
      els.categoryFilter.appendChild(opt);
    });

    state.pharmacies.forEach((p) => {
      const opt = document.createElement("option");
      opt.value = p.id;
      opt.textContent = `${p.name} (${p.district})`;
      els.adminPharmacySelect.appendChild(opt);
    });
  }

  // Üst Saat ve Özet Kartları Güncelleme
  function renderClockAndSummary() {
    const nowInfo = getEffectiveNow();
    els.currentTimeLabel.textContent = nowInfo.timeStr;
    els.currentDayLabel.textContent = nowInfo.isSimulated
      ? `${DAY_NAMES[nowInfo.dayIndex]} • Simüle Saat`
      : `${DAY_NAMES[nowInfo.dayIndex]} • Canlı`;

    els.liveDot.classList.toggle("simulated", nowInfo.isSimulated);

    let openCount = 0;
    let dutyCount = 0;
    let closedCount = 0;

    state.pharmacies.forEach((pharmacy) => {
      const st = evaluatePharmacyStatus(pharmacy, nowInfo);
      if (st.isOpen) openCount += 1;
      else closedCount += 1;
      if (st.isDuty) dutyCount += 1;
    });

    els.statOpenCount.textContent = openCount;
    els.statDutyCount.textContent = dutyCount;
    els.statClosedCount.textContent = closedCount;
    els.statProductCount.textContent = state.products.length;
  }

  // Eczaneleri Render Et
  function renderPharmacies() {
    const nowInfo = getEffectiveNow();
    const query = state.pharmacySearch.trim().toLocaleLowerCase("tr-TR");

    // Arama sorgusu bir ürüne de denk geliyorsa eşleşen ürünleri bul
    const matchingProducts = query
      ? state.products.filter(
          (prod) =>
            prod.name.toLocaleLowerCase("tr-TR").includes(query) ||
            prod.category.toLocaleLowerCase("tr-TR").includes(query) ||
            prod.brand.toLocaleLowerCase("tr-TR").includes(query)
        )
      : [];

    const enriched = state.pharmacies.map((pharmacy) => ({
      pharmacy,
      status: evaluatePharmacyStatus(pharmacy, nowInfo)
    }));

    // Harita pinlerini filtre öncesi tüm eczaneler için güncelle (filtrelenenleri vurgula)
    const filtered = enriched.filter(({ pharmacy, status }) => {
      if (state.districtFilter !== "all" && pharmacy.district !== state.districtFilter) return false;
      if (state.pharmacyStatusFilter === "open" && !status.isOpen) return false;
      if (state.pharmacyStatusFilter === "duty" && !status.isDuty) return false;
      if (state.pharmacyStatusFilter === "closed" && status.isOpen) return false;

      if (query) {
        const textMatch =
          pharmacy.name.toLocaleLowerCase("tr-TR").includes(query) ||
          pharmacy.district.toLocaleLowerCase("tr-TR").includes(query) ||
          pharmacy.neighborhood.toLocaleLowerCase("tr-TR").includes(query) ||
          pharmacy.address.toLocaleLowerCase("tr-TR").includes(query);

        const productMatch = matchingProducts.some((prod) => {
          const entry = pharmacy.inventory[prod.id];
          return entry && entry.qty > 0;
        });

        if (!textMatch && !productMatch) return false;
      }
      return true;
    });

    // Sıralama: Nöbetçi -> Açık -> Kapanmak Üzere -> Kapalı, sonra mesafe
    const rank = { duty: 0, open: 1, closing: 2, closed: 3 };
    filtered.sort((a, b) => {
      const rDiff = rank[a.status.code] - rank[b.status.code];
      if (rDiff !== 0) return rDiff;
      return a.pharmacy.distanceKm - b.pharmacy.distanceKm;
    });

    renderMapPins(enriched, new Set(filtered.map((x) => x.pharmacy.id)));

    if (filtered.length === 0) {
      els.pharmacyGrid.innerHTML = `
        <div class="empty-state">
          <h3>Eşleşen eczane bulunamadı</h3>
          <p>Arama kelimesini değiştirin veya durum filtresini "Tümü" olarak seçin.</p>
        </div>
      `;
      return;
    }

    els.pharmacyGrid.innerHTML = filtered
      .map(({ pharmacy, status }) => {
        const totalInStock = state.products.filter(
          (p) => pharmacy.inventory[p.id] && pharmacy.inventory[p.id].qty > 0
        ).length;
        const outCount = state.products.length - totalInStock;

        // Eğer kullanıcı ürün adı aradıysa kartta ilgili ürünün stok rozetini göster
        const previewProducts = matchingProducts.length > 0
          ? matchingProducts.slice(0, 3)
          : state.products.slice(0, 2);

        const previewHtml = previewProducts
          .map((prod) => {
            const meta = getStockMeta(pharmacy.inventory[prod.id]);
            const shortName = prod.name.split(" ").slice(0, 2).join(" ");
            const qtyLabel = meta.status === "out" ? "Yok" : `${pharmacy.inventory[prod.id].qty} ad.`;
            return `<span class="stock-chip ${meta.chipClass}">${shortName}: ${qtyLabel}</span>`;
          })
          .join("");

        return `
          <article class="card pharmacy-card" data-pharmacy-id="${pharmacy.id}" tabindex="0">
            <div class="pharmacy-card-top">
              <div>
                <h3 class="pharmacy-name">${pharmacy.name}</h3>
                <div class="pharmacy-loc">${pharmacy.district} • ${pharmacy.neighborhood}</div>
              </div>
              <span class="status-badge ${status.badgeClass}">${status.badgeLabel}</span>
            </div>

            <div class="schedule-status-box">
              <strong>${status.headline}</strong>
              <span class="schedule-hours-row">${status.todayHoursText}</span>
            </div>

            <div class="matched-products-preview">
              ${previewHtml}
            </div>

            <div class="stock-summary-row">
              <span>✅ <strong>${totalInStock}</strong> ürün stokta</span>
              <span>❌ <strong>${outCount}</strong> ürün tükendi</span>
            </div>

            <div class="pharmacy-card-footer">
              <span class="distance-tag">📍 ${pharmacy.distanceKm} km • ${pharmacy.phone}</span>
              <button type="button" class="btn btn-sm btn-outline">Saat & Stok Detayı</button>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function renderMapPins(enriched, visibleIds) {
    els.mapPinsLayer.innerHTML = enriched
      .map(({ pharmacy, status }) => {
        const dimmed = !visibleIds.has(pharmacy.id) ? "opacity: 0.35;" : "";
        const shortName = pharmacy.name.replace(" Eczanesi", "");
        return `
          <button
            type="button"
            class="map-pin ${status.pinClass}"
            style="left: ${pharmacy.mapPos.x}%; top: ${pharmacy.mapPos.y}%; ${dimmed}"
            data-map-pharmacy-id="${pharmacy.id}"
            title="${pharmacy.name} — ${status.badgeLabel}"
          >
            ${shortName}
          </button>
        `;
      })
      .join("");
  }

  // Ürün Odaklı Görünümü Render Et
  function renderProductsMode() {
    const nowInfo = getEffectiveNow();
    const query = state.productSearch.trim().toLocaleLowerCase("tr-TR");

    const filteredProducts = state.products.filter((prod) => {
      if (state.categoryFilter !== "all" && prod.category !== state.categoryFilter) return false;
      if (query) {
        const match =
          prod.name.toLocaleLowerCase("tr-TR").includes(query) ||
          prod.brand.toLocaleLowerCase("tr-TR").includes(query) ||
          prod.category.toLocaleLowerCase("tr-TR").includes(query) ||
          prod.description.toLocaleLowerCase("tr-TR").includes(query);
        if (!match) return false;
      }
      if (state.onlyInStockOpen) {
        const hasOpenStock = state.pharmacies.some((ph) => {
          const st = evaluatePharmacyStatus(ph, nowInfo);
          const inv = ph.inventory[prod.id];
          return st.isOpen && inv && inv.qty > 0;
        });
        if (!hasOpenStock) return false;
      }
      return true;
    });

    if (filteredProducts.length === 0) {
      els.productCatalog.innerHTML = `
        <div class="empty-state">
          <h3>Ürün bulunamadı</h3>
          <p>Arama kriterlerinizi veya "Sadece şu an açık eczanelerde stoğu olanlar" filtresini kontrol edin.</p>
        </div>
      `;
    } else {
      els.productCatalog.innerHTML = filteredProducts
        .map((prod) => {
          const openWithStock = state.pharmacies.filter((ph) => {
            const st = evaluatePharmacyStatus(ph, nowInfo);
            const inv = ph.inventory[prod.id];
            return st.isOpen && inv && inv.qty > 0;
          }).length;

          const totalWithStock = state.pharmacies.filter((ph) => {
            const inv = ph.inventory[prod.id];
            return inv && inv.qty > 0;
          }).length;

          const isSelected = prod.id === state.selectedProductId;

          return `
            <article class="product-card ${isSelected ? "selected" : ""}" data-product-id="${prod.id}" tabindex="0">
              <div class="product-meta-top">
                <span class="cat-tag">${prod.category}</span>
                <span class="${prod.prescription ? "rx-tag" : "otc-tag"}">
                  ${prod.prescription ? "Reçeteli" : "Reçetesiz"}
                </span>
              </div>
              <h3>${prod.name}</h3>
              <div class="product-brand">${prod.brand} • ${prod.unit}</div>
              <div class="product-card-bottom">
                <span class="product-price">₺${prod.price.toFixed(2)}</span>
                <span class="stock-chip ${openWithStock > 0 ? "in-stock" : "out-stock"}">
                  ${openWithStock} açık eczanede (toplam ${totalWithStock})
                </span>
              </div>
            </article>
          `;
        })
        .join("");
    }

    renderSelectedProductPanel(nowInfo);
  }

  function renderSelectedProductPanel(nowInfo) {
    const product = state.products.find((p) => p.id === state.selectedProductId);
    if (!product) return;

    const rows = state.pharmacies
      .map((ph) => {
        const status = evaluatePharmacyStatus(ph, nowInfo);
        const inv = ph.inventory[product.id] || { qty: 0, restock: null };
        const stockMeta = getStockMeta(inv);
        return { ph, status, inv, stockMeta };
      })
      .sort((a, b) => {
        // Önce stokta olan + açık olanlar
        const aScore = (a.inv.qty > 0 ? 0 : 10) + (a.status.isOpen ? 0 : 5);
        const bScore = (b.inv.qty > 0 ? 0 : 10) + (b.status.isOpen ? 0 : 5);
        if (aScore !== bScore) return aScore - bScore;
        return a.ph.distanceKm - b.ph.distanceKm;
      });

    els.productAvailabilityPanel.innerHTML = `
      <div class="product-meta-top" style="margin-bottom:8px;">
        <span class="cat-tag">${product.category}</span>
        <span class="${product.prescription ? "rx-tag" : "otc-tag"}">
          ${product.prescription ? "Yalnızca Reçete ile" : "Reçetesiz Temin"}
        </span>
      </div>
      <h2 style="margin:0 0 6px; font-size:1.22rem;">${product.name}</h2>
      <p style="margin:0 0 12px; font-size:0.86rem; color:var(--text-muted);">${product.description}</p>
      <div style="display:flex; justify-content:space-between; align-items:center; padding-bottom:12px; border-bottom:1px solid var(--border);">
        <span style="font-size:0.85rem; color:var(--text-soft);">Tavsiye edilen fiyat: <strong>₺${product.price.toFixed(2)}</strong> / ${product.unit}</span>
      </div>

      <h3 style="margin:14px 0 4px; font-size:0.95rem;">Eczanelere Göre Stok & Açıklık Durumu</h3>
      <div class="availability-list">
        ${rows
          .map(
            ({ ph, status, stockMeta }) => `
            <div class="availability-row ${stockMeta.status !== "out" ? "is-available" : ""}">
              <div class="avail-left">
                <h4>${ph.name}</h4>
                <div class="avail-sub">
                  <span>${ph.district} • ${ph.distanceKm} km</span>
                  <span class="status-badge ${status.badgeClass}">${status.badgeLabel}</span>
                </div>
                <div style="font-size:0.75rem; color:var(--text-soft); margin-top:3px;">${status.headline}</div>
              </div>
              <div class="avail-right">
                <span class="stock-chip ${stockMeta.chipClass}">${stockMeta.label}</span>
                ${stockMeta.restockText ? `<span class="restock-note">${stockMeta.restockText}</span>` : ""}
                <button type="button" class="btn btn-sm btn-outline" data-open-pharmacy="${ph.id}">Eczaneyi Gör</button>
              </div>
            </div>
          `
          )
          .join("")}
      </div>
    `;
  }

  // Eczane Detay Modalı
  function openPharmacyModal(pharmacyId) {
    state.activeModalPharmacyId = pharmacyId;
    state.modalInvSearch = "";
    renderPharmacyModal();
    els.pharmacyModalBackdrop.classList.remove("hidden");
  }

  function renderPharmacyModal() {
    const pharmacy = state.pharmacies.find((p) => p.id === state.activeModalPharmacyId);
    if (!pharmacy) return;

    const nowInfo = getEffectiveNow();
    const status = evaluatePharmacyStatus(pharmacy, nowInfo);
    const invQuery = state.modalInvSearch.trim().toLocaleLowerCase("tr-TR");

    // Haftalık tablo satırları (Pazartesi'den Pazar'a sırala: 1,2,3,4,5,6,0)
    const weekOrder = [1, 2, 3, 4, 5, 6, 0];
    const scheduleRows = weekOrder
      .map((dayIdx) => {
        const sched = pharmacy.schedule[dayIdx];
        const isDuty = pharmacy.dutyDays.includes(dayIdx);
        const isToday = dayIdx === nowInfo.dayIndex;
        let hourText = sched ? `${sched.open} – ${sched.close}` : "Kapalı";
        if (isDuty) {
          hourText = `${sched ? sched.open : "08:30"} – Ertesi gün 08:30 (Nöbetçi)`;
        }
        return `
          <tr class="${isToday ? "today-row" : ""}">
            <td>${DAY_NAMES[dayIdx]} ${isToday ? "(Seçili Gün)" : ""}</td>
            <td>${hourText}</td>
            <td>${isDuty ? '<span class="status-badge badge-duty">Nöbetçi</span>' : sched ? "Normal Mesai" : "Hafta Sonu Kapalı"}</td>
          </tr>
        `;
      })
      .join("");

    const invItems = state.products
      .filter((prod) => {
        if (!invQuery) return true;
        return (
          prod.name.toLocaleLowerCase("tr-TR").includes(invQuery) ||
          prod.category.toLocaleLowerCase("tr-TR").includes(invQuery)
        );
      })
      .map((prod) => {
        const entry = pharmacy.inventory[prod.id];
        const meta = getStockMeta(entry);
        return `
          <div class="modal-inv-item">
            <div>
              <div style="font-weight:700; font-size:0.88rem;">${prod.name}</div>
              <div style="font-size:0.76rem; color:var(--text-soft);">
                ${prod.category} • ₺${prod.price.toFixed(2)} ${prod.prescription ? "• Reçeteli" : ""}
              </div>
              ${meta.restockText ? `<div class="restock-note">${meta.restockText}</div>` : ""}
            </div>
            <span class="stock-chip ${meta.chipClass}">${meta.label}</span>
          </div>
        `;
      })
      .join("");

    els.pharmacyModalBody.innerHTML = `
      <div class="modal-header-block">
        <span class="status-badge ${status.badgeClass}">${status.badgeLabel}</span>
        <h2 id="modalPharmacyTitle">${pharmacy.name}</h2>
        <div style="color:var(--text-muted); font-size:0.9rem;">${status.headline}</div>
      </div>

      <div class="modal-meta-grid">
        <div class="meta-box">
          <strong>Adres & Konum</strong>
          <div>${pharmacy.address}</div>
          <div style="color:var(--text-soft); margin-top:4px;">Yaklaşık ${pharmacy.distanceKm} km mesafede</div>
        </div>
        <div class="meta-box">
          <strong>Sorumlu Eczacı & İletişim</strong>
          <div>${pharmacy.pharmacist}</div>
          <div style="margin-top:4px;">📞 ${pharmacy.phone}</div>
        </div>
        <div class="meta-box">
          <strong>Sunulan Hizmetler</strong>
          <div>${pharmacy.features.join(" • ")}</div>
        </div>
      </div>

      <h3 style="margin:0 0 8px; font-size:1rem;">Haftalık Çalışma Saatleri & Nöbet Günleri</h3>
      <table class="weekly-table">
        <thead>
          <tr>
            <th>Gün</th>
            <th>Açık Olduğu Saatler</th>
            <th>Durum</th>
          </tr>
        </thead>
        <tbody>${scheduleRows}</tbody>
      </table>

      <div class="modal-inventory-toolbar">
        <h3 style="margin:0; font-size:1rem;">Eczanedeki Ürün Stokları</h3>
        <input
          type="search"
          id="modalInvSearchInput"
          placeholder="Bu eczanede ürün ara..."
          value="${escapeAttr(state.modalInvSearch)}"
        />
      </div>
      <div class="modal-inv-list">${invItems || "<p>Aranan ürün bulunamadı.</p>"}</div>
    `;

    const searchInput = document.getElementById("modalInvSearchInput");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        state.modalInvSearch = e.target.value;
        renderPharmacyModal();
        const restored = document.getElementById("modalInvSearchInput");
        if (restored) {
          restored.focus();
          restored.setSelectionRange(restored.value.length, restored.value.length);
        }
      });
    }
  }

  function escapeAttr(str) {
    return String(str).replace(/"/g, "&quot;");
  }

  // Eczacı Paneli (Stok & Nöbet Yönetimi)
  function renderAdminPanel() {
    const pharmacyId = els.adminPharmacySelect.value || state.pharmacies[0].id;
    const pharmacy = state.pharmacies.find((p) => p.id === pharmacyId);
    if (!pharmacy) return;

    const nowInfo = getEffectiveNow();
    const isDutyToday = pharmacy.dutyDays.includes(nowInfo.dayIndex);

    els.adminDutyBox.innerHTML = `
      <label class="checkbox-pill">
        <input type="checkbox" id="adminDutyCheckbox" ${isDutyToday ? "checked" : ""} />
        <span>${DAY_NAMES[nowInfo.dayIndex]} günü Nöbetçi Eczane</span>
      </label>
    `;

    document.getElementById("adminDutyCheckbox").addEventListener("change", (e) => {
      if (e.target.checked) {
        if (!pharmacy.dutyDays.includes(nowInfo.dayIndex)) {
          pharmacy.dutyDays.push(nowInfo.dayIndex);
        }
      } else {
        pharmacy.dutyDays = pharmacy.dutyDays.filter((d) => d !== nowInfo.dayIndex);
      }
      saveStateData();
      refreshAll();
    });

    els.adminProductList.innerHTML = state.products
      .map((prod) => {
        const entry = pharmacy.inventory[prod.id] || { qty: 0, restock: null };
        return `
          <div class="admin-product-row">
            <div>
              <div style="font-weight:700; font-size:0.88rem;">${prod.name}</div>
              <div style="font-size:0.75rem; color:var(--text-soft);">${prod.category}</div>
            </div>
            <div class="qty-stepper">
              <button type="button" class="qty-btn" data-admin-action="zero" data-prod="${prod.id}" title="Stoğu Sıfırla">0</button>
              <button type="button" class="qty-btn" data-admin-action="dec" data-prod="${prod.id}">-</button>
              <span class="qty-val">${entry.qty} adet</span>
              <button type="button" class="qty-btn" data-admin-action="inc" data-prod="${prod.id}">+</button>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function refreshAll() {
    renderClockAndSummary();
    renderPharmacies();
    renderProductsMode();
    if (!els.pharmacyModalBackdrop.classList.contains("hidden") && state.activeModalPharmacyId) {
      renderPharmacyModal();
    }
  }

  // Olay Dinleyicileri
  function bindEvents() {
    // Mod değişimi
    els.modeTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        state.mode = tab.dataset.mode;
        els.modeTabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle("active", active);
          t.setAttribute("aria-selected", String(active));
        });
        els.pharmaciesSection.classList.toggle("hidden", state.mode !== "pharmacies");
        els.productsSection.classList.toggle("hidden", state.mode !== "products");
      });
    });

    // Saat simülatörü
    els.toggleSimulatorBtn.addEventListener("click", () => {
      const opening = els.simulatorBar.classList.toggle("hidden") === false;
      els.toggleSimulatorBtn.classList.toggle("active", opening);
      if (opening && !state.useSimulatedTime) {
        const now = new Date();
        state.simDay = now.getDay();
        state.simTime = toHHMM(now);
        els.simDaySelect.value = String(state.simDay);
        els.simTimeInput.value = state.simTime;
      }
    });

    els.simDaySelect.addEventListener("change", (e) => {
      state.useSimulatedTime = true;
      state.simDay = Number(e.target.value);
      refreshAll();
    });

    els.simTimeInput.addEventListener("input", (e) => {
      if (!e.target.value) return;
      state.useSimulatedTime = true;
      state.simTime = e.target.value;
      refreshAll();
    });

    document.querySelectorAll(".preset-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.useSimulatedTime = true;
        state.simDay = Number(btn.dataset.day);
        state.simTime = btn.dataset.time;
        els.simDaySelect.value = btn.dataset.day;
        els.simTimeInput.value = btn.dataset.time;
        refreshAll();
      });
    });

    els.resetLiveTimeBtn.addEventListener("click", () => {
      state.useSimulatedTime = false;
      els.simulatorBar.classList.add("hidden");
      els.toggleSimulatorBtn.classList.remove("active");
      refreshAll();
    });

    // Eczane filtreleri
    els.pharmacySearchInput.addEventListener("input", (e) => {
      state.pharmacySearch = e.target.value;
      renderPharmacies();
    });

    els.districtFilter.addEventListener("change", (e) => {
      state.districtFilter = e.target.value;
      renderPharmacies();
    });

    els.pharmacyStatusFilter.addEventListener("click", (e) => {
      const pill = e.target.closest(".pill");
      if (!pill) return;
      state.pharmacyStatusFilter = pill.dataset.status;
      els.pharmacyStatusFilter.querySelectorAll(".pill").forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      renderPharmacies();
    });

    // Eczane kartı & Harita pini tıklama
    els.pharmacyGrid.addEventListener("click", (e) => {
      const card = e.target.closest("[data-pharmacy-id]");
      if (card) openPharmacyModal(card.dataset.pharmacyId);
    });

    els.mapPinsLayer.addEventListener("click", (e) => {
      const pin = e.target.closest("[data-map-pharmacy-id]");
      if (pin) openPharmacyModal(pin.dataset.mapPharmacyId);
    });

    // Ürün filtreleri
    els.productSearchInput.addEventListener("input", (e) => {
      state.productSearch = e.target.value;
      renderProductsMode();
    });

    els.categoryFilter.addEventListener("change", (e) => {
      state.categoryFilter = e.target.value;
      renderProductsMode();
    });

    els.onlyInStockOpenCheck.addEventListener("change", (e) => {
      state.onlyInStockOpen = e.target.checked;
      renderProductsMode();
    });

    els.productCatalog.addEventListener("click", (e) => {
      const card = e.target.closest("[data-product-id]");
      if (!card) return;
      state.selectedProductId = card.dataset.productId;
      renderProductsMode();
    });

    els.productAvailabilityPanel.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-open-pharmacy]");
      if (btn) openPharmacyModal(btn.dataset.openPharmacy);
    });

    // Modal kapatma
    els.closePharmacyModal.addEventListener("click", () => {
      els.pharmacyModalBackdrop.classList.add("hidden");
    });

    els.pharmacyModalBackdrop.addEventListener("click", (e) => {
      if (e.target === els.pharmacyModalBackdrop) {
        els.pharmacyModalBackdrop.classList.add("hidden");
      }
    });

    // Admin Modalı
    els.openAdminBtn.addEventListener("click", () => {
      renderAdminPanel();
      els.adminModalBackdrop.classList.remove("hidden");
    });

    const closeAdmin = () => els.adminModalBackdrop.classList.add("hidden");
    els.closeAdminModal.addEventListener("click", closeAdmin);
    els.doneAdminBtn.addEventListener("click", closeAdmin);
    els.adminModalBackdrop.addEventListener("click", (e) => {
      if (e.target === els.adminModalBackdrop) closeAdmin();
    });

    els.adminPharmacySelect.addEventListener("change", renderAdminPanel);

    els.adminProductList.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-admin-action]");
      if (!btn) return;
      const pharmacy = state.pharmacies.find((p) => p.id === els.adminPharmacySelect.value);
      if (!pharmacy) return;
      const prodId = btn.dataset.prod;
      if (!pharmacy.inventory[prodId]) {
        pharmacy.inventory[prodId] = { qty: 0, restock: "Yarın 10:00" };
      }
      const entry = pharmacy.inventory[prodId];
      if (btn.dataset.adminAction === "inc") entry.qty += 1;
      else if (btn.dataset.adminAction === "dec") entry.qty = Math.max(0, entry.qty - 1);
      else if (btn.dataset.adminAction === "zero") entry.qty = 0;

      if (entry.qty === 0 && !entry.restock) {
        entry.restock = "Yarın 10:00";
      }
      saveStateData();
      renderAdminPanel();
      refreshAll();
    });

    els.resetDemoDataBtn.addEventListener("click", () => {
      localStorage.removeItem(STORAGE_KEY);
      loadStateData();
      renderAdminPanel();
      refreshAll();
    });

    // Escape tuşu ile modal kapatma
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        els.pharmacyModalBackdrop.classList.add("hidden");
        els.adminModalBackdrop.classList.add("hidden");
      }
    });
  }

  // Başlatma
  function init() {
    loadStateData();
    populateFilterOptions();
    bindEvents();
    refreshAll();

    // Gerçek saat modunda her 30 saniyede bir güncelle
    setInterval(() => {
      if (!state.useSimulatedTime) {
        refreshAll();
      }
    }, 30000);
  }

  init();
})();
