/* =====================================================
   RHS TOUR AND TRAVELS
   ADMIN.JS
   ===================================================== */

const $ = (id) => document.getElementById(id);

const state = {
  bookings: [],
  packages: [],
  gallery: [],
  destinations: [],
  editingPackage: false,
  editingDestination: false,
  receiptCustomization: null,
  receiptCustomizationBookingId: ""
};


/* =====================================================
   BASIC UI HELPERS
   ===================================================== */

function showLogin() {
  const loginPanel = $("loginPanel");
  const dashboard = $("dashboard");

  if (loginPanel) loginPanel.hidden = false;
  if (dashboard) dashboard.hidden = true;
}

function showDashboard() {
  const loginPanel = $("loginPanel");
  const dashboard = $("dashboard");

  if (loginPanel) loginPanel.hidden = true;
  if (dashboard) dashboard.hidden = false;
}

function setMessage(id, message = "", type = "") {
  const el = $(id);

  if (!el) return;

  el.textContent = message;
  el.className = type ? `message ${type}` : "message";
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function cell(value) {
  return escapeHtml(value ?? "-");
}

function capitalize(value) {
  if (!value) return "";

  return String(value)
    .charAt(0)
    .toUpperCase() + String(value).slice(1);
}

function formatPrice(value) {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return "—";
  }

  const number = Number(value);

  if (Number.isNaN(number)) {
    return escapeHtml(value);
  }

  return `৳${number.toLocaleString("en-BD")}`;
}

function formatDate(value) {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return escapeHtml(value);
  }

  return date.toLocaleDateString("en-BD", {
    year: "numeric",
    month: "short",
    day: "numeric"
  });
}

function formatDateTime(value) {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return escapeHtml(value);
  }

  return date.toLocaleString("en-BD", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  });
}

function encodeId(value) {
  return encodeURIComponent(String(value ?? ""));
}

function decodeId(value) {
  return decodeURIComponent(String(value ?? ""));
}


/* =====================================================
   API HELPER
   ===================================================== */

async function api(path, options = {}) {
  const config = {
    credentials: "include",
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(options.headers || {})
    }
  };

  const response = await fetch(`/api${path}`, config);

  let data = null;

  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message =
      data?.error ||
      data?.message ||
      `Request failed (${response.status})`;

    throw new Error(message);
  }

  return data;
}


/* =====================================================
   LOGIN
   ===================================================== */

async function login(email, password) {
  const message = $("loginMessage");

  try {
    if (message) {
      message.textContent = "Logging in...";
      message.className = "message";
    }

    await api("/admin/login", {
      method: "POST",
      body: JSON.stringify({
        email,
        password
      })
    });

    showDashboard();

    await loadAll();

    setMessage(
      "loginMessage",
      ""
    );

  } catch (error) {
    showLogin();

    setMessage(
      "loginMessage",
      error.message || "Login failed.",
      "error"
    );
  }
}

async function logout() {
  try {
    await api("/admin/logout", {
      method: "POST"
    });
  } catch {
    // Ignore logout errors.
  }

  showLogin();
}


/* =====================================================
   SESSION CHECK
   ===================================================== */

async function checkSession() {
  try {
    await api("/admin/me");

    showDashboard();

    await loadAll();

  } catch {
    showLogin();
  }
}


/* =====================================================
   LOAD EVERYTHING
   ===================================================== */

async function loadAll() {
  try {
    await Promise.all([
      loadBookings(),
      loadDestinations(),
      loadPackages(),
      loadGallery()
    ]);
  } catch (error) {
    console.error("Load error:", error);
  }
}


/* =====================================================
   BOOKINGS
   ===================================================== */

async function loadBookings() {
  try {
    const data = await api("/admin/bookings");

    state.bookings =
      Array.isArray(data)
        ? data
        : Array.isArray(data?.bookings)
          ? data.bookings
          : [];

    renderBookings();
    updateStatistics();
    populateReceiptBookingSelect();

  } catch (error) {
    console.error("Bookings load error:", error);

    state.bookings = [];

    renderBookings();

    setMessage(
      "bookingMessage",
      error.message || "Unable to load bookings.",
      "error"
    );
  }
}


/* =====================================================
   IMPORTANT BOOKING ID HELPER
   ===================================================== */

function getBookingId(booking) {
  return (
    booking?.booking_id ??
    booking?.bookingId ??
    booking?.id ??
    ""
  );
}


/* =====================================================
   BOOKING REFERENCE
   ===================================================== */

function getBookingReference(booking) {
  return (
    booking?.reference ??
    booking?.booking_reference ??
    booking?.bookingReference ??
    booking?.ref ??
    booking?.booking_id ??
    booking?.bookingId ??
    booking?.id ??
    "-"
  );
}


/* =====================================================
   BOOKING CUSTOMER
   ===================================================== */

function getBookingCustomer(booking) {
  return (
    booking?.customer_name ??
    booking?.customerName ??
    booking?.name ??
    "-"
  );
}


/* =====================================================
   BOOKING PACKAGE
   ===================================================== */

function getBookingPackage(booking) {
  return (
    booking?.package_name ??
    booking?.packageName ??
    booking?.package ??
    booking?.package_id ??
    "-"
  );
}


/* =====================================================
   TRAVEL DATE
   ===================================================== */

function getBookingTravelDate(booking) {
  return (
    booking?.travel_date ??
    booking?.travelDate ??
    "-"
  );
}


/* =====================================================
   PEOPLE
   ===================================================== */

function getBookingPeople(booking) {
  return (
    booking?.people ??
    booking?.persons ??
    booking?.guests ??
    booking?.number_of_people ??
    "-"
  );
}


/* =====================================================
   PAYMENT METHOD
   ===================================================== */

function getBookingPaymentMethod(booking) {
  return (
    booking?.payment_method ??
    booking?.paymentMethod ??
    "-"
  );
}


/* =====================================================
   TRANSACTION ID
   ===================================================== */

function getBookingTransactionId(booking) {
  return (
    booking?.transaction_id ??
    booking?.transactionId ??
    "-"
  );
}


/* =====================================================
   PAYMENT STATUS
   ===================================================== */

function getBookingPaymentStatus(booking) {
  return (
    booking?.payment_status ??
    booking?.paymentStatus ??
    "unpaid"
  );
}


/* =====================================================
   BOOKING STATUS
   ===================================================== */

function getBookingStatus(booking) {
  return (
    booking?.status ??
    booking?.booking_status ??
    booking?.bookingStatus ??
    "pending"
  );
}


/* =====================================================
   TOTAL AMOUNT
   ===================================================== */

function getBookingTotal(booking) {
  return (
    booking?.full_amount ??
    booking?.fullAmount ??
    booking?.total_amount ??
    booking?.totalAmount ??
    booking?.total ??
    booking?.price ??
    0
  );
}


/* =====================================================
   RECEIVED AMOUNT
   ===================================================== */

function getBookingReceived(booking) {
  return (
    booking?.advance_amount ??
    booking?.advanceAmount ??
    booking?.received_amount ??
    booking?.receivedAmount ??
    booking?.received ??
    0
  );
}


/* =====================================================
   DUE AMOUNT
   ===================================================== */

function getBookingDue(booking) {
  if (
    booking?.due_amount !== undefined &&
    booking?.due_amount !== null
  ) {
    return booking.due_amount;
  }

  if (
    booking?.dueAmount !== undefined &&
    booking?.dueAmount !== null
  ) {
    return booking.dueAmount;
  }

  const total = Number(getBookingTotal(booking) || 0);
  const received = Number(getBookingReceived(booking) || 0);

  return Math.max(0, total - received);
}


/* =====================================================
   PHONE
   ===================================================== */

function getBookingPhone(booking) {
  return (
    booking?.phone ??
    booking?.mobile ??
    booking?.mobile_number ??
    booking?.whatsapp ??
    ""
  );
}


/* =====================================================
   RENDER BOOKINGS
   ===================================================== */

function renderBookings() {
  const tbody = $("bookingRows");

  if (!tbody) return;

  if (!state.bookings.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="13" class="empty-state">
          No bookings found.
        </td>
      </tr>
    `;

    return;
  }

  tbody.innerHTML = state.bookings.map((booking) => {

    const bookingId = getBookingId(booking);
    const encodedId = encodeId(bookingId);

    const reference =
      getBookingReference(booking);

    const customer =
      getBookingCustomer(booking);

    const packageName =
      getBookingPackage(booking);

    const travelDate =
      getBookingTravelDate(booking);

    const people =
      getBookingPeople(booking);

    const paymentMethod =
      getBookingPaymentMethod(booking);

    const transactionId =
      getBookingTransactionId(booking);

    const paymentStatus =
      String(getBookingPaymentStatus(booking))
        .toLowerCase();

    const bookingStatus =
      String(getBookingStatus(booking))
        .toLowerCase();

    const total =
      getBookingTotal(booking);

    const received =
      getBookingReceived(booking);

    const due =
      getBookingDue(booking);

    return `
      <tr>

        <td>
          ${cell(reference)}
        </td>

        <td>
          <strong>${cell(customer)}</strong>
          ${
            getBookingPhone(booking)
              ? `<br><small>${cell(getBookingPhone(booking))}</small>`
              : ""
          }
        </td>

        <td>
          ${cell(packageName)}
        </td>

        <td>
          ${cell(formatDate(travelDate))}
        </td>

        <td>
          ${cell(people)}
        </td>

        <td>
          ${cell(capitalize(paymentMethod))}
        </td>

        <td>
          ${cell(transactionId)}
        </td>

        <td>
          ${formatPrice(total)}
        </td>

        <td>
          ${formatPrice(received)}
        </td>

        <td>
          ${formatPrice(due)}
        </td>

        <td>
          <select
            onchange="markPayment('${encodedId}', this.value)"
          >
            <option
              value="unpaid"
              ${paymentStatus === "unpaid" ? "selected" : ""}
            >
              Unpaid
            </option>

            <option
              value="paid"
              ${paymentStatus === "paid" ? "selected" : ""}
            >
              Paid
            </option>
          </select>
        </td>

        <td>
          <select
            onchange="updateBookingStatus('${encodedId}', this.value)"
          >
            <option
              value="pending"
              ${bookingStatus === "pending" ? "selected" : ""}
            >
              Pending
            </option>

            <option
              value="confirmed"
              ${bookingStatus === "confirmed" ? "selected" : ""}
            >
              Confirmed
            </option>

            <option
              value="cancelled"
              ${bookingStatus === "cancelled" ? "selected" : ""}
            >
              Cancelled
            </option>
          </select>
        </td>

        <td class="booking-actions">

          <button
            type="button"
            onclick="openReceiptCustomizer('${encodedId}')"
          >
            Customize
          </button>

          <button
            type="button"
            onclick="viewReceipt('${encodedId}')"
          >
            Receipt
          </button>

          <button
            type="button"
            onclick="sendReceiptEmail('${encodedId}')"
          >
            Email
          </button>

          <button
            type="button"
            onclick="sendWhatsApp('${encodedId}')"
          >
            WhatsApp
          </button>

        </td>

      </tr>
    `;
  }).join("");
}


/* =====================================================
   FIND BOOKING
   ===================================================== */

function findBooking(id) {
  const decodedId = decodeId(id);

  return state.bookings.find((booking) => {

    const bookingId =
      String(getBookingId(booking));

    const reference =
      String(getBookingReference(booking));

    return (
      bookingId === decodedId ||
      reference === decodedId
    );
  });
}


/* =====================================================
   UPDATE BOOKING STATUS
   ===================================================== */

async function updateBookingStatus(id, status) {
  const bookingId = decodeId(id);

  if (!bookingId) {
    alert("Booking ID not found.");
    return;
  }

  try {
    await api(
      `/admin/bookings/${encodeId(bookingId)}`,
      {
        method: "PATCH",
        body: JSON.stringify({
          status
        })
      }
    );

    await loadBookings();

  } catch (error) {
    alert(
      error.message ||
      "Unable to update booking status."
    );

    await loadBookings();
  }
}


/* =====================================================
   UPDATE PAYMENT STATUS
   ===================================================== */

async function markPayment(id, status) {
  const bookingId = decodeId(id);

  if (!bookingId) {
    alert("Booking ID not found.");
    return;
  }

  try {
    await api(
      `/admin/bookings/${encodeId(bookingId)}/payment`,
      {
        method: "PATCH",
        body: JSON.stringify({
          payment_status: status
        })
      }
    );

    await loadBookings();

  } catch (error) {
    alert(
      error.message ||
      "Unable to update payment status."
    );

    await loadBookings();
  }
}


/* =====================================================
   VIEW RECEIPT
   ===================================================== */

async function viewReceipt(id) {
  const bookingId = decodeId(id);

  if (!bookingId) {
    alert("Booking ID not found.");
    return;
  }

  try {
    const data = await api(
      `/admin/bookings/${encodeId(bookingId)}/receipt`
    );

    if (data?.receiptUrl) {
      window.open(
        data.receiptUrl,
        "_blank"
      );
      return;
    }

    if (data?.url) {
      window.open(
        data.url,
        "_blank"
      );
      return;
    }

    alert(
      "Receipt link was not returned."
    );

  } catch (error) {
    alert(
      error.message ||
      "Unable to generate receipt."
    );
  }
}


/* =====================================================
   SEND RECEIPT EMAIL
   ===================================================== */

async function sendReceiptEmail(id) {
  const bookingId = decodeId(id);

  if (!bookingId) {
    alert("Booking ID not found.");
    return;
  }

  const booking = findBooking(id);

  if (!booking) {
    alert("Booking not found.");
    return;
  }

  const customer =
    getBookingCustomer(booking);

  const confirmed =
    confirm(
      `Send receipt email to ${customer}?`
    );

  if (!confirmed) return;

  try {
    const data = await api(
      `/admin/bookings/${encodeId(bookingId)}/email-receipt`,
      {
        method: "POST"
      }
    );

    alert(
      data?.message ||
      "Receipt email sent successfully."
    );

  } catch (error) {
    alert(
      error.message ||
      "Unable to send receipt email."
    );
  }
}


/* =====================================================
   RECEIPT CUSTOMIZER
   ===================================================== */

const RECEIPT_DEFAULTS = {
  receipt_title: "Payment Confirmed!",
  receipt_subtitle: "Your booking is confirmed and payment has been received.",
  tagline: "Explore • Travel • Discover",
  thank_you_title: "Thank you for choosing RHS TOUR & TRAVELS!",
  thank_you_message: "We appreciate your trust in us. We look forward to serving you on your journey.",
  custom_note: "",
  terms: "",
  footer_name: "RHS TOUR & TRAVELS",
  footer_tagline: "Explore • Travel • Discover",
  show_email: 1,
  show_payment: 1,
  show_reference: 1,
  show_amounts: 0
};

function setReceiptFormValue(id, value) {
  const el = $(id);
  if (!el) return;
  el.value = value ?? "";
}

function setReceiptFormChecked(id, value) {
  const el = $(id);
  if (!el) return;
  el.checked = Number(value) === 1 || value === true;
}

function resetReceiptCustomizationForm() {
  const c = RECEIPT_DEFAULTS;
  setReceiptFormValue("receiptTitle", c.receipt_title);
  setReceiptFormValue("receiptSubtitle", c.receipt_subtitle);
  setReceiptFormValue("receiptTagline", c.tagline);
  setReceiptFormValue("receiptThankYouTitle", c.thank_you_title);
  setReceiptFormValue("receiptThankYouMessage", c.thank_you_message);
  setReceiptFormValue("receiptCustomNote", c.custom_note);
  setReceiptFormValue("receiptTerms", c.terms);
  setReceiptFormValue("receiptFooterName", c.footer_name);
  setReceiptFormValue("receiptFooterTagline", c.footer_tagline);
  setReceiptFormChecked("receiptShowEmail", c.show_email);
  setReceiptFormChecked("receiptShowPayment", c.show_payment);
  setReceiptFormChecked("receiptShowReference", c.show_reference);
  setReceiptFormChecked("receiptShowAmounts", c.show_amounts);
}

function populateReceiptBookingSelect() {
  const select = $("receiptBookingSelect");
  if (!select) return;

  const current = select.value;

  select.innerHTML = `
    <option value="">Select a booking</option>
    ${state.bookings.map((booking) => {
      const id = String(getBookingId(booking) || "");
      if (!id) return "";
      const label = `${getBookingReference(booking)} — ${getBookingCustomer(booking)} — ${getBookingPackage(booking)}`;
      return `<option value="${escapeHtml(id)}">${escapeHtml(label)}</option>`;
    }).join("")}
  `;

  if (current && state.bookings.some((b) => String(getBookingId(b)) === current)) {
    select.value = current;
  }
}

async function loadReceiptCustomization(bookingId) {
  if (!bookingId) {
    resetReceiptCustomizationForm();
    state.receiptCustomization = null;
    state.receiptCustomizationBookingId = "";
    return;
  }

  try {
    const data = await api(`/admin/bookings/${encodeId(bookingId)}/receipt-customization`);
    const c = { ...RECEIPT_DEFAULTS, ...(data?.customization || {}) };

    setReceiptFormValue("receiptTitle", c.receipt_title);
    setReceiptFormValue("receiptSubtitle", c.receipt_subtitle);
    setReceiptFormValue("receiptTagline", c.tagline);
    setReceiptFormValue("receiptThankYouTitle", c.thank_you_title);
    setReceiptFormValue("receiptThankYouMessage", c.thank_you_message);
    setReceiptFormValue("receiptCustomNote", c.custom_note);
    setReceiptFormValue("receiptTerms", c.terms);
    setReceiptFormValue("receiptFooterName", c.footer_name);
    setReceiptFormValue("receiptFooterTagline", c.footer_tagline);
    setReceiptFormChecked("receiptShowEmail", c.show_email);
    setReceiptFormChecked("receiptShowPayment", c.show_payment);
    setReceiptFormChecked("receiptShowReference", c.show_reference);
    setReceiptFormChecked("receiptShowAmounts", c.show_amounts);

    state.receiptCustomization = c;
    state.receiptCustomizationBookingId = bookingId;
    setMessage("receiptCustomizationMessage", "Saved customization loaded.", "success");
  } catch (error) {
    resetReceiptCustomizationForm();
    state.receiptCustomization = null;
    state.receiptCustomizationBookingId = bookingId;
    setMessage("receiptCustomizationMessage", error.message || "Unable to load receipt customization.", "error");
  }
}

function getReceiptCustomizationFormData() {
  return {
    receipt_title: String($("receiptTitle")?.value || "").trim(),
    receipt_subtitle: String($("receiptSubtitle")?.value || "").trim(),
    tagline: String($("receiptTagline")?.value || "").trim(),
    thank_you_title: String($("receiptThankYouTitle")?.value || "").trim(),
    thank_you_message: String($("receiptThankYouMessage")?.value || "").trim(),
    custom_note: String($("receiptCustomNote")?.value || "").trim(),
    terms: String($("receiptTerms")?.value || "").trim(),
    footer_name: String($("receiptFooterName")?.value || "").trim(),
    footer_tagline: String($("receiptFooterTagline")?.value || "").trim(),
    show_email: $("receiptShowEmail")?.checked ? 1 : 0,
    show_payment: $("receiptShowPayment")?.checked ? 1 : 0,
    show_reference: $("receiptShowReference")?.checked ? 1 : 0,
    show_amounts: $("receiptShowAmounts")?.checked ? 1 : 0
  };
}

async function saveReceiptCustomization(event, previewAfterSave = false) {
  if (event) event.preventDefault();

  const bookingId = String($("receiptBookingSelect")?.value || "").trim();
  if (!bookingId) {
    setMessage("receiptCustomizationMessage", "Please select a booking first.", "error");
    return false;
  }

  const submitButtons = document.querySelectorAll("#receiptCustomizationForm button");
  submitButtons.forEach((button) => { button.disabled = true; });

  try {
    const data = await api(`/admin/bookings/${encodeId(bookingId)}/receipt-customization`, {
      method: "PUT",
      body: JSON.stringify(getReceiptCustomizationFormData())
    });

    state.receiptCustomization = data?.customization || getReceiptCustomizationFormData();
    state.receiptCustomizationBookingId = bookingId;

    setMessage("receiptCustomizationMessage", "Receipt customization saved successfully.", "success");

    if (previewAfterSave) {
      const booking = findBooking(encodeId(bookingId));
      if (booking && String(getBookingStatus(booking)).toLowerCase() === "confirmed" && String(getBookingPaymentStatus(booking)).toLowerCase() === "paid") {
        await viewReceipt(encodeId(bookingId));
      } else {
        setMessage("receiptCustomizationMessage", "Saved successfully. Preview is available after this booking is confirmed and payment is approved.", "success");
      }
    }

    return true;
  } catch (error) {
    setMessage("receiptCustomizationMessage", error.message || "Unable to save receipt customization.", "error");
    return false;
  } finally {
    submitButtons.forEach((button) => { button.disabled = false; });
  }
}

function openReceiptCustomizer(id) {
  const bookingId = decodeId(id);
  const select = $("receiptBookingSelect");
  const section = $("receipt-customizer");

  if (!bookingId || !select || !section) return;

  select.value = bookingId;
  section.scrollIntoView({ behavior: "smooth", block: "start" });
  loadReceiptCustomization(bookingId);
}

/* =====================================================
   WHATSAPP
   ===================================================== */

function sendWhatsApp(id) {
  const booking =
    findBooking(id);

  if (!booking) {
    alert("Booking not found.");
    return;
  }

  const phone =
    getBookingPhone(booking);

  if (!phone) {
    alert(
      "Customer phone number not found."
    );

    return;
  }

  const customer =
    getBookingCustomer(booking);

  const reference =
    getBookingReference(booking);

  const packageName =
    getBookingPackage(booking);

  const travelDate =
    getBookingTravelDate(booking);

  const message =
    `Hello ${customer},\n\n` +
    `This is RHS Tour and Travels.\n\n` +
    `Booking Reference: ${reference}\n` +
    `Package: ${packageName}\n` +
    `Travel Date: ${formatDate(travelDate)}\n\n` +
    `Thank you for choosing RHS Tour and Travels.`;

  let cleanPhone =
    String(phone)
      .replace(/\D/g, "");

  if (
    cleanPhone.startsWith("0")
  ) {
    cleanPhone =
      "880" +
      cleanPhone.slice(1);
  }

  if (
    !cleanPhone.startsWith("880")
  ) {
    cleanPhone =
      "880" +
      cleanPhone;
  }

  const url =
    `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;

  window.open(
    url,
    "_blank"
  );
}


/* =====================================================
   STATISTICS
   ===================================================== */

function updateStatistics() {
  const total =
    state.bookings.length;

  const pending =
    state.bookings.filter(
      (booking) =>
        String(
          getBookingStatus(booking)
        ).toLowerCase() === "pending"
    ).length;

  const confirmed =
    state.bookings.filter(
      (booking) =>
        String(
          getBookingStatus(booking)
        ).toLowerCase() === "confirmed"
    ).length;

  const cancelled =
    state.bookings.filter(
      (booking) =>
        String(
          getBookingStatus(booking)
        ).toLowerCase() === "cancelled"
    ).length;

  if ($("total")) {
    $("total").textContent = total;
  }

  if ($("pending")) {
    $("pending").textContent = pending;
  }

  if ($("confirmed")) {
    $("confirmed").textContent = confirmed;
  }

  if ($("cancelled")) {
    $("cancelled").textContent = cancelled;
  }
}


/* =====================================================
   DESTINATIONS
   ===================================================== */

async function loadDestinations() {
  try {
    const data =
      await api("/admin/destinations");

    state.destinations =
      Array.isArray(data)
        ? data
        : Array.isArray(data?.destinations)
          ? data.destinations
          : [];

    renderDestinations();

    populatePackageDestinations();

    populateGalleryDestinations();

    /*
     * Destinations and packages/gallery are loaded
     * at the same time. Re-render them after destinations
     * arrive so destination names appear correctly.
     */
    renderPackages();
    renderGallery();

  } catch (error) {
    console.error(
      "Destination load error:",
      error
    );

    state.destinations = [];

    renderDestinations();

    populatePackageDestinations();

    populateGalleryDestinations();

    setMessage(
      "destinationMessage",
      error.message ||
      "Unable to load destinations.",
      "error"
    );
  }
}


/* =====================================================
   RENDER DESTINATIONS
   ===================================================== */

function renderDestinations() {
  const tbody =
    $("destinationRows");

  if (!tbody) return;

  if (!state.destinations.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="empty-state">
          No destinations found.
        </td>
      </tr>
    `;

    return;
  }

  tbody.innerHTML =
    state.destinations.map(
      (destination) => {

        const id =
          destination?.id ?? "";

        const image =
          destination?.image ?? "";

        const name =
          destination?.name ?? "";

        const description =
          destination?.description ?? "";

        const active =
          destination?.active ?? 1;

        return `
          <tr>

            <td>
              ${
                image
                  ? `
                    <img
                      src="${escapeHtml(image)}"
                      alt="${escapeHtml(name)}"
                      style="
                        width:70px;
                        height:50px;
                        object-fit:cover;
                        border-radius:8px;
                      "
                    >
                  `
                  : "—"
              }
            </td>

            <td>
              <strong>
                ${cell(name)}
              </strong>
            </td>

            <td>
              ${cell(id)}
            </td>

            <td>
              ${cell(description)}
            </td>

            <td>
              ${
                Number(active) === 1
                  ? "Active"
                  : "Inactive"
              }
            </td>

            <td>

              <button
                type="button"
                onclick="editDestination('${encodeId(id)}')"
              >
                Edit
              </button>

              <button
                type="button"
                onclick="deleteDestination('${encodeId(id)}')"
              >
                Delete
              </button>

            </td>

          </tr>
        `;
      }
    ).join("");
}


/* =====================================================
   POPULATE PACKAGE DESTINATIONS
   ===================================================== */

function populatePackageDestinations() {
  const select =
    $("packageDestination");

  if (!select) return;

  const current =
    select.value;

  select.innerHTML = `
    <option value="">
      Select destination
    </option>
  `;

  state.destinations.forEach(
    (destination) => {

      const option =
        document.createElement("option");

      option.value =
        destination.id;

      option.textContent =
        destination.name;

      select.appendChild(option);
    }
  );

  if (current) {
    select.value = current;
  }
}


/* =====================================================
   DESTINATION FORM
   ===================================================== */

function resetDestinationForm() {
  const form =
    $("destinationForm");

  if (form) {
    form.reset();
  }

  if ($("destinationEditId")) {
    $("destinationEditId").value = "";
  }

  state.editingDestination = false;

  if ($("destinationSave")) {
    $("destinationSave").textContent =
      "Save Destination";
  }

  if ($("destinationCancel")) {
    $("destinationCancel").hidden = true;
  }

  setMessage(
    "destinationMessage",
    ""
  );
}


/* =====================================================
   EDIT DESTINATION
   ===================================================== */

function editDestination(id) {
  const destination =
    state.destinations.find(
      (item) =>
        String(item.id) ===
        String(decodeId(id))
    );

  if (!destination) {
    alert("Destination not found.");
    return;
  }

  if ($("destinationEditId")) {
    $("destinationEditId").value =
      destination.id ?? "";
  }

  if ($("destinationId")) {
    $("destinationId").value =
      destination.id ?? "";
  }

  if ($("destinationName")) {
    $("destinationName").value =
      destination.name ?? "";
  }

  if ($("destinationImage")) {
    $("destinationImage").value =
      destination.image ?? "";
  }

  if ($("destinationDescription")) {
    $("destinationDescription").value =
      destination.description ?? "";
  }

  state.editingDestination = true;

  if ($("destinationSave")) {
    $("destinationSave").textContent =
      "Update Destination";
  }

  if ($("destinationCancel")) {
    $("destinationCancel").hidden = false;
  }

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}


/* =====================================================
   SAVE DESTINATION
   ===================================================== */

async function saveDestination(event) {
  event.preventDefault();

  const id =
    $("destinationEditId")?.value ||
    $("destinationId")?.value ||
    "";

  const name =
    $("destinationName")?.value.trim() ||
    "";

  const image =
    $("destinationImage")?.value.trim() ||
    "";

  const description =
    $("destinationDescription")?.value.trim() ||
    "";

  if (!id || !name) {
    setMessage(
      "destinationMessage",
      "Destination ID and name are required.",
      "error"
    );

    return;
  }

  try {
    if ($("destinationSave")) {
      $("destinationSave").disabled = true;
    }

    await api("/admin/destinations", {
      method: "POST",
      body: JSON.stringify({
        id,
        name,
        image,
        description,
        active: 1
      })
    });

    setMessage(
      "destinationMessage",
      "Destination saved successfully.",
      "success"
    );

    resetDestinationForm();

    await loadDestinations();

  } catch (error) {
    setMessage(
      "destinationMessage",
      error.message ||
      "Unable to save destination.",
      "error"
    );

  } finally {
    if ($("destinationSave")) {
      $("destinationSave").disabled = false;
    }
  }
}


/* =====================================================
   DELETE DESTINATION
   ===================================================== */

async function deleteDestination(id) {
  const destinationId =
    decodeId(id);

  const destination =
    state.destinations.find(
      (item) =>
        String(item.id) ===
        String(destinationId)
    );

  const name =
    destination?.name ||
    destinationId;

  if (
    !confirm(
      `Delete destination "${name}"?`
    )
  ) {
    return;
  }

  try {
    await api(
      `/admin/destinations/${encodeId(destinationId)}`,
      {
        method: "DELETE"
      }
    );

    await loadDestinations();
    await loadPackages();
    await loadGallery();

  } catch (error) {
    alert(
      error.message ||
      "Unable to delete destination."
    );
  }
}


/* =====================================================
   PACKAGES
   ===================================================== */

async function loadPackages() {
  try {
    /*
     * Packages are publicly readable.
     * The admin endpoint is for POST/DELETE actions.
     */
    const data =
      await api("/packages");

    state.packages =
      Array.isArray(data)
        ? data
        : Array.isArray(data?.packages)
          ? data.packages
          : [];

    renderPackages();

  } catch (error) {
    console.error(
      "Package load error:",
      error
    );

    state.packages = [];

    renderPackages();

    setMessage(
      "packageMessage",
      error.message ||
      "Unable to load packages.",
      "error"
    );
  }
}


/* =====================================================
   RENDER PACKAGES
   ===================================================== */

function renderPackages() {
  const tbody =
    $("packageRows");

  if (!tbody) return;

  if (!state.packages.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="10" class="empty-state">
          No packages found.
        </td>
      </tr>
    `;

    return;
  }

  tbody.innerHTML =
    state.packages.map(
      (pkg) => {

        const id =
          pkg?.id ?? "";

        const destinationId =
          pkg?.destination_id ??
          pkg?.destinationId ??
          "";

        const destination =
          state.destinations.find(
            (item) =>
              String(item.id) ===
              String(destinationId)
          );

        const image =
          pkg?.image ?? "";

        return `
          <tr>

            <td>
              ${
                image
                  ? `
                    <img
                      src="${escapeHtml(image)}"
                      alt="${escapeHtml(pkg?.name || "")}"
                      style="
                        width:70px;
                        height:50px;
                        object-fit:cover;
                        border-radius:8px;
                      "
                    >
                  `
                  : "—"
              }
            </td>

            <td>
              <strong>
                ${cell(pkg?.id)}
              </strong>
            </td>

            <td>
              ${
                destination
                  ? `
                    <span class="destination-badge">
                      ${cell(destination.name)}
                    </span>
                  `
                  : "—"
              }
            </td>

            <td>
              ${cell(pkg?.name)}
            </td>

            <td>
              ${cell(pkg?.category)}
            </td>

            <td>
              ${formatPrice(pkg?.price)}
            </td>

            <td>
              ${formatPrice(pkg?.old_price)}
            </td>

            <td>
              ${cell(pkg?.tag)}
            </td>

            <td>
              ${
                Number(pkg?.active ?? 1) === 1
                  ? "Active"
                  : "Inactive"
              }
            </td>

            <td>

              <button
                type="button"
                onclick="editPackage('${encodeId(id)}')"
              >
                Edit
              </button>

              <button
                type="button"
                onclick="deletePackage('${encodeId(id)}')"
              >
                Delete
              </button>

            </td>

          </tr>
        `;
      }
    ).join("");
}


/* =====================================================
   RESET PACKAGE FORM
   ===================================================== */

function resetPackageForm() {
  const form =
    $("packageForm");

  if (form) {
    form.reset();
  }

  if ($("packageEditId")) {
    $("packageEditId").value = "";
  }

  state.editingPackage = false;

  if ($("packageSave")) {
    $("packageSave").textContent =
      "Save Package";
  }

  if ($("packageCancel")) {
    $("packageCancel").hidden = true;
  }

  setMessage(
    "packageMessage",
    ""
  );
}


/* =====================================================
   EDIT PACKAGE
   ===================================================== */

function editPackage(id) {
  const packageId =
    decodeId(id);

  const pkg =
    state.packages.find(
      (item) =>
        String(item.id) ===
        String(packageId)
    );

  if (!pkg) {
    alert("Package not found.");
    return;
  }

  if ($("packageEditId")) {
    $("packageEditId").value =
      pkg.id ?? "";
  }

  if ($("packageDestination")) {
    $("packageDestination").value =
      pkg.destination_id ??
      pkg.destinationId ??
      "";
  }

  if ($("packageId")) {
    $("packageId").value =
      pkg.id ?? "";
  }

  if ($("packageName")) {
    $("packageName").value =
      pkg.name ?? "";
  }

  if ($("packageCategory")) {
    $("packageCategory").value =
      pkg.category ?? "";
  }

  if ($("packagePrice")) {
    $("packagePrice").value =
      pkg.price ?? "";
  }

  if ($("packageOldPrice")) {
    $("packageOldPrice").value =
      pkg.old_price ?? "";
  }

  if ($("packageTag")) {
    $("packageTag").value =
      pkg.tag ?? "";
  }

  if ($("packagePriceLabel")) {
    $("packagePriceLabel").value =
      pkg.price_label ?? "From";
  }

  if ($("packageImage")) {
    $("packageImage").value =
      pkg.image ?? "";
  }

  if ($("packageDescription")) {
    $("packageDescription").value =
      pkg.description ?? "";
  }

  state.editingPackage = true;

  if ($("packageSave")) {
    $("packageSave").textContent =
      "Update Package";
  }

  if ($("packageCancel")) {
    $("packageCancel").hidden = false;
  }

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}


/* =====================================================
   SAVE PACKAGE
   ===================================================== */

async function savePackage(event) {
  event.preventDefault();

  const id =
    $("packageEditId")?.value ||
    $("packageId")?.value.trim() ||
    "";

  const destinationId =
    $("packageDestination")?.value ||
    "";

  const name =
    $("packageName")?.value.trim() ||
    "";

  const category =
    $("packageCategory")?.value.trim() ||
    "";

  const price =
    $("packagePrice")?.value || "";

  const oldPrice =
    $("packageOldPrice")?.value || "";

  const tag =
    $("packageTag")?.value.trim() ||
    "";

  const priceLabel =
    $("packagePriceLabel")?.value.trim() ||
    "From";

  const image =
    $("packageImage")?.value.trim() ||
    "";

  const description =
    $("packageDescription")?.value.trim() ||
    "";

  if (!id || !name) {
    setMessage(
      "packageMessage",
      "Package ID and name are required.",
      "error"
    );

    return;
  }

  if (!destinationId) {
    setMessage(
      "packageMessage",
      "Please select a destination.",
      "error"
    );

    return;
  }

  try {
    if ($("packageSave")) {
      $("packageSave").disabled = true;
    }

    await api("/admin/packages", {
      method: "POST",
      body: JSON.stringify({
        id,
        name,
        category,
        price:
          price === ""
            ? null
            : Number(price),
        old_price:
          oldPrice === ""
            ? null
            : Number(oldPrice),
        tag,
        image,
        description,
        price_label: priceLabel,
        active: 1,
        destination_id: destinationId
      })
    });

    setMessage(
      "packageMessage",
      "Package saved successfully.",
      "success"
    );

    resetPackageForm();

    await loadPackages();

  } catch (error) {
    setMessage(
      "packageMessage",
      error.message ||
      "Unable to save package.",
      "error"
    );

  } finally {
    if ($("packageSave")) {
      $("packageSave").disabled = false;
    }
  }
}


/* =====================================================
   DELETE PACKAGE
   ===================================================== */

async function deletePackage(id) {
  const packageId =
    decodeId(id);

  const pkg =
    state.packages.find(
      (item) =>
        String(item.id) ===
        String(packageId)
    );

  const name =
    pkg?.name ||
    packageId;

  if (
    !confirm(
      `Delete package "${name}"?`
    )
  ) {
    return;
  }

  try {
    await api(
      `/admin/packages/${encodeId(packageId)}`,
      {
        method: "DELETE"
      }
    );

    await loadPackages();

  } catch (error) {
    alert(
      error.message ||
      "Unable to delete package."
    );
  }
}


/* =====================================================
   GALLERY
   ===================================================== */

async function loadGallery() {
  try {
    /*
     * Gallery photos are publicly readable.
     * The admin endpoint is for POST/DELETE actions.
     */
    const data =
      await api("/gallery");

    state.gallery =
      Array.isArray(data)
        ? data
        : Array.isArray(data?.gallery)
          ? data.gallery
          : [];

    renderGallery();

  } catch (error) {
    console.error(
      "Gallery load error:",
      error
    );

    state.gallery = [];

    renderGallery();

    setMessage(
      "galleryMessage",
      error.message ||
      "Unable to load gallery.",
      "error"
    );
  }
}


/* =====================================================
   RENDER GALLERY
   ===================================================== */

function renderGallery() {
  const tbody =
    $("galleryRows");

  if (!tbody) return;

  if (!state.gallery.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="empty-state">
          No gallery photos found.
        </td>
      </tr>
    `;

    return;
  }

  tbody.innerHTML =
    state.gallery.map(
      (photo) => {

        const id =
          photo?.id ?? "";

        const destinationId =
          photo?.destination_id ??
          photo?.destinationId ??
          "";

        const destination =
          state.destinations.find(
            (item) =>
              String(item.id) ===
              String(destinationId)
          );

        const image =
          photo?.image ??
          photo?.image_url ??
          "";

        const caption =
          photo?.caption ??
          photo?.title ??
          "";

        return `
          <tr>

            <td>
              ${
                image
                  ? `
                    <img
                      src="${escapeHtml(image)}"
                      alt="${escapeHtml(caption)}"
                      style="
                        width:90px;
                        height:60px;
                        object-fit:cover;
                        border-radius:8px;
                      "
                    >
                  `
                  : "—"
              }
            </td>

            <td>
              ${
                destination
                  ? `
                    <span class="destination-badge">
                      ${cell(destination.name)}
                    </span>
                  `
                  : "—"
              }
            </td>

            <td>
              ${cell(caption)}
            </td>

            <td>
              ${cell(id)}
            </td>

            <td>
              ${cell(image)}
            </td>

            <td>

              <button
                type="button"
                onclick="deleteGallery('${encodeId(id)}')"
              >
                Delete
              </button>

            </td>

          </tr>
        `;
      }
    ).join("");
}


/* =====================================================
   GALLERY DESTINATION SELECT
   ===================================================== */

function populateGalleryDestinations() {
  const select =
    $("galleryDestination");

  if (!select) return;

  const current =
    select.value;

  select.innerHTML = `
    <option value="">
      Select destination
    </option>
  `;

  state.destinations.forEach(
    (destination) => {

      const option =
        document.createElement("option");

      option.value =
        destination.id;

      option.textContent =
        destination.name;

      select.appendChild(option);
    }
  );

  if (current) {
    select.value = current;
  }
}


/* =====================================================
   SAVE GALLERY
   ===================================================== */

async function saveGallery(event) {
  event.preventDefault();

  const destinationId =
    $("galleryDestination")?.value ||
    "";

  const image =
    $("galleryImage")?.value.trim() ||
    "";

  const caption =
    $("galleryCaption")?.value.trim() ||
    "";

  if (!destinationId) {
    setMessage(
      "galleryMessage",
      "Please select a destination.",
      "error"
    );

    return;
  }

  if (!image) {
    setMessage(
      "galleryMessage",
      "Image URL is required.",
      "error"
    );

    return;
  }

  try {
    if ($("gallerySave")) {
      $("gallerySave").disabled = true;
    }

    await api("/admin/gallery", {
      method: "POST",
      body: JSON.stringify({
        destination_id: destinationId,
        image,
        caption
      })
    });

    setMessage(
      "galleryMessage",
      "Gallery photo added successfully.",
      "success"
    );

    if ($("galleryForm")) {
      $("galleryForm").reset();
    }

    await loadGallery();

  } catch (error) {
    setMessage(
      "galleryMessage",
      error.message ||
      "Unable to add gallery photo.",
      "error"
    );

  } finally {
    if ($("gallerySave")) {
      $("gallerySave").disabled = false;
    }
  }
}


/* =====================================================
   DELETE GALLERY PHOTO
   ===================================================== */

async function deleteGallery(id) {
  const galleryId =
    decodeId(id);

  if (
    !confirm(
      "Delete this gallery photo?"
    )
  ) {
    return;
  }

  try {
    await api(
      `/admin/gallery/${encodeId(galleryId)}`,
      {
        method: "DELETE"
      }
    );

    await loadGallery();

  } catch (error) {
    alert(
      error.message ||
      "Unable to delete gallery photo."
    );
  }
}


/* =====================================================
   EVENT SETUP
   ===================================================== */

function setupEvents() {

  /* -----------------------------
     LOGIN
     ----------------------------- */

  const loginForm =
    $("loginForm");

  if (loginForm) {

    loginForm.addEventListener(
      "submit",
      async (event) => {

        event.preventDefault();

        const formData =
          new FormData(loginForm);

        const email =
          String(
            formData.get("email") || ""
          ).trim();

        const password =
          String(
            formData.get("password") || ""
          );

        await login(
          email,
          password
        );
      }
    );
  }


  /* -----------------------------
     LOGOUT
     ----------------------------- */

  const logoutButton =
    $("logout");

  if (logoutButton) {
    logoutButton.addEventListener(
      "click",
      logout
    );
  }


  /* -----------------------------
     REFRESH
     ----------------------------- */

  const refreshButton =
    $("refresh");

  if (refreshButton) {
    refreshButton.addEventListener(
      "click",
      loadAll
    );
  }


  /* -----------------------------
     RECEIPT CUSTOMIZER
     ----------------------------- */

  const receiptForm = $("receiptCustomizationForm");
  if (receiptForm) {
    receiptForm.addEventListener("submit", (event) => saveReceiptCustomization(event, false));
  }

  const receiptPreviewButton = $("receiptPreviewButton");
  if (receiptPreviewButton) {
    receiptPreviewButton.addEventListener("click", () => saveReceiptCustomization(null, true));
  }

  const receiptResetButton = $("receiptResetButton");
  if (receiptResetButton) {
    receiptResetButton.addEventListener("click", () => {
      resetReceiptCustomizationForm();
      setMessage("receiptCustomizationMessage", "Receipt customization reset to the standard RHS design. Save to apply it.", "success");
    });
  }

  const receiptBookingSelect = $("receiptBookingSelect");
  if (receiptBookingSelect) {
    receiptBookingSelect.addEventListener("change", () => loadReceiptCustomization(receiptBookingSelect.value));
  }


  /* -----------------------------
     DESTINATION FORM
     ----------------------------- */

  const destinationForm =
    $("destinationForm");

  if (destinationForm) {
    destinationForm.addEventListener(
      "submit",
      saveDestination
    );
  }


  /* -----------------------------
     DESTINATION CANCEL
     ----------------------------- */

  const destinationCancel =
    $("destinationCancel");

  if (destinationCancel) {
    destinationCancel.addEventListener(
      "click",
      resetDestinationForm
    );
  }


  /* -----------------------------
     PACKAGE FORM
     ----------------------------- */

  const packageForm =
    $("packageForm");

  if (packageForm) {
    packageForm.addEventListener(
      "submit",
      savePackage
    );
  }


  /* -----------------------------
     PACKAGE CANCEL
     ----------------------------- */

  const packageCancel =
    $("packageCancel");

  if (packageCancel) {
    packageCancel.addEventListener(
      "click",
      resetPackageForm
    );
  }


  /* -----------------------------
     GALLERY FORM
     ----------------------------- */

  const galleryForm =
    $("galleryForm");

  if (galleryForm) {
    galleryForm.addEventListener(
      "submit",
      saveGallery
    );
  }


  /* -----------------------------
     GALLERY CANCEL
     ----------------------------- */

  const galleryCancel =
    $("galleryCancel");

  if (galleryCancel) {

    galleryCancel.addEventListener(
      "click",
      () => {

        if ($("galleryForm")) {
          $("galleryForm").reset();
        }

        setMessage(
          "galleryMessage",
          ""
        );
      }
    );
  }


  /* -----------------------------
     INITIAL DESTINATION SELECTS
     ----------------------------- */

  populatePackageDestinations();
  populateGalleryDestinations();
}


/* =====================================================
   GLOBAL FUNCTIONS
   ===================================================== */

window.updateBookingStatus =
  updateBookingStatus;

window.markPayment =
  markPayment;

window.viewReceipt =
  viewReceipt;

window.openReceiptCustomizer =
  openReceiptCustomizer;

window.sendReceiptEmail =
  sendReceiptEmail;

window.sendWhatsApp =
  sendWhatsApp;

window.editDestination =
  editDestination;

window.deleteDestination =
  deleteDestination;

window.editPackage =
  editPackage;

window.deletePackage =
  deletePackage;

window.deleteGallery =
  deleteGallery;


/* =====================================================
   START
   ===================================================== */

showLogin();

setupEvents();

checkSession();
