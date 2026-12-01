// ===== FUNCIONES FIJAS DEL MENÚ =====
function toggleMenu(titulo) {
  const seccion = titulo.nextElementSibling;
  if (!seccion) return;
  seccion.style.display = seccion.style.display === "block" ? "none" : "block";
}
function toggleCantidad(checkbox) {
  const item = checkbox.closest(".item");
  if (!item) return;
  const cantidad = item.querySelector(".cantidad");
  if (!cantidad) return;
  if (checkbox.checked) {
    cantidad.disabled = false;
    if (Number(cantidad.value) === 0) cantidad.value = 1;
  } else {
    cantidad.value = 0;
    cantidad.disabled = true;
  }
  calcularTotal();
}
function toggleDescripcion(checkbox) {
  const item = checkbox.closest(".item");
  if (!item) return;
  const desc = item.querySelector(".descripcion");
  if (!desc) return;
  desc.style.display = checkbox.checked ? "block" : "none";
}
function calcularTotal() {
  let subtotal = 0;
  let contadorEmpaque = 0;
  document.querySelectorAll(".check-plato").forEach(cb => {
    if (!cb.checked) return;
    const item = cb.closest(".item");
    if (!item) return;
    const cantidad = Number(item.querySelector(".cantidad")?.value) || 0;
    if (cantidad <= 0) return;
    const sel = item.querySelector(".tamano");
    const precio = sel ? Number(sel.value) : Number(item.querySelector(".item-linea span")?.dataset.precio);
    subtotal += (precio || 0) * cantidad;
    contadorEmpaque += cantidad;
  });
  const tipoEntrega = document.getElementById("tipoEntrega")?.value;
  // [SI EL RESTAURANTE COBRA DOMICILIO: descomentar]
  // if (tipoEntrega === "A domicilio") subtotal += COSTO_DOMICILIO;
  // [SI EL RESTAURANTE COBRA EMPAQUE: descomentar]
  // let empaque = (tipoEntrega === "Comer dentro del local") ? 0 : contadorEmpaque * 1500;
  // subtotal += empaque;
  document.getElementById("total").innerText = "$" + subtotal.toLocaleString("es-CO");
  document.getElementById("totalPedido").value = subtotal;
}

// ===== COPIAR DATOS DE PAGO =====
function copiarDato(btn, texto) {
  const listo = () => {
    btn.textContent = "✅ Copiado";
    btn.classList.add("ok");
    setTimeout(() => { btn.textContent = "📋 Copiar"; btn.classList.remove("ok"); }, 2000);
  };
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(texto).then(listo).catch(() => copiarAlterno(texto, listo));
  } else {
    copiarAlterno(texto, listo);
  }
}
function copiarAlterno(texto, listo) {
  const ta = document.createElement("textarea");
  ta.value = texto; ta.style.position = "fixed"; ta.style.opacity = "0";
  document.body.appendChild(ta); ta.select();
  try { document.execCommand("copy"); listo(); } catch (e) {}
  document.body.removeChild(ta);
}


// ===== CONFIGURACIÓN =====
const NUMERO_WHATSAPP = "573136216566";
const FORM_URL = "https://docs.google.com/forms/d/e/1FAIpQLScGjJnseYRqxINFn95lgTuZI9buUfK_7z8W1VLsD9elgo7TPw/formResponse";

// ===== TIPO DE ENTREGA =====
const tipoEntrega = document.getElementById("tipoEntrega");
tipoEntrega.addEventListener("change", () => {
  const v = tipoEntrega.value;
  document.getElementById("direccionField").style.display = v === "A domicilio" ? "block" : "none";
  document.getElementById("costoDomicilio").style.display = v === "A domicilio" ? "block" : "none";
  document.getElementById("direccion").required = v === "A domicilio";
  const mesa = document.getElementById("mesaField");
  if (mesa) mesa.style.display = v === "Comer dentro del local" ? "block" : "none";
  calcularTotal();
});

// ===== TIPO DE PAGO =====
const tipoPago = document.getElementById("tipoPago");
const MAPA_PAGO = {"Efectivo":"efectivoField","Llave":"infoLlave","Bancolombia":"infoBanco"};
tipoPago.addEventListener("change", () => {
  const ef = document.getElementById("efectivoField");
  if (ef) ef.style.display = "none";
  document.querySelectorAll(".info-transferencia").forEach(c => c.style.display = "none");
  const idc = MAPA_PAGO[tipoPago.value];
  const info = document.getElementById("infoPago");
  if (idc === "efectivoField") { if (ef) ef.style.display = "block"; info.style.display = "none"; }
  else if (idc) { document.getElementById(idc).style.display = "block"; info.style.display = "block"; }
  else { info.style.display = "none"; }
});


// ===== PLATOS CON TAMAÑO: combo, un tamaño distinto por plato y aviso =====
const aviso = document.getElementById("avisoTamanos");
let avisoTimer;
const avisar = (texto) => {
  aviso.querySelector("span").textContent = texto;
  aviso.style.display = "flex";
  clearTimeout(avisoTimer);
  avisoTimer = setTimeout(() => { aviso.style.display = "none"; }, 9000);
};
aviso.querySelector("button").addEventListener("click", () => { aviso.style.display = "none"; });

// Cada plato con tamaño: la cantidad real (oculta) vale 1 por fila y el número visible está solo en el plato principal
document.querySelectorAll(".item").forEach(it => {
  it.dataset.grupo = it.querySelector(".check-plato").value;
  if (!it.querySelector(".combo-opts")) return;
  const real = it.querySelector(".cantidad");
  real.style.display = "none";
  const num = document.createElement("input");
  num.type = "number"; num.min = "1"; num.max = "30"; num.value = "0"; num.disabled = true;
  num.className = "num-platos"; num.setAttribute("inputmode", "numeric");
  real.after(num);
});
const filas = (g) => [...document.querySelectorAll(".item")].filter(x => x.dataset.grupo === g);
const numerar = (g) => {
  const grupo = filas(g);
  grupo.forEach((it, i) => {
    let tag = it.querySelector(".plato-n");
    if (!tag) { tag = document.createElement("small"); tag.className = "plato-n"; it.querySelector("label").appendChild(tag); }
    tag.textContent = grupo.length > 1 ? " · Plato " + (i + 1) : "";
  });
};
document.addEventListener("change", (e) => {
  const t = e.target;
  const item = t.closest(".item");
  if (!item) return;
  const g = item.dataset.grupo;
  const conTamano = !!item.querySelector(".combo-opts");
  // Combo: mostrar papas y bebida
  if (t.classList.contains("tamano")) {
    const c = item.querySelector(".combo-opts");
    if (c) {
      const esCombo = t.options[t.selectedIndex].text.startsWith("Combo");
      c.style.display = esCombo ? "flex" : "none";
    }
  }
  // Papas/bebida del combo: el recuadro deja de parpadear cuando ya eligió las dos
  if (t.classList.contains("opt-combo")) {
    const c = t.closest(".combo-opts");
    c.classList.toggle("pendiente", ![...c.querySelectorAll("select")].every(x => x.value));
  }
  if (t.classList.contains("check-plato")) {
    const esExtra = item.classList.contains("extra");
    // Desmarcar: quitar el plato (si es el principal, también sus platos extra)
    if (!t.checked) {
      if (esExtra) {
        item.remove();
        const p = filas(g)[0], n = p ? p.querySelector(".num-platos") : null;
        if (n) n.value = filas(g).length;
      } else {
        filas(g).forEach(x => { if (x !== item) x.remove(); });
        const n = item.querySelector(".num-platos");
        if (n) { n.value = 0; n.disabled = true; }
      }
      numerar(g); calcularTotal(); return;
    }
    // Marcar un plato con tamaño: activar su número y avisar
    if (conTamano && !esExtra) {
      const n = item.querySelector(".num-platos");
      n.disabled = false; n.value = 1;
      avisar("💡 Elige tus papas y bebida (incluidas). ¿Más de un combo? Sube la cantidad y elige para cada uno.");
    }
  }
  // Número del plato principal: crea o quita filas hasta llegar a esa cantidad
  if (t.classList.contains("num-platos")) {
    let n = Math.floor(Number(t.value) || 0);
    if (n <= 0) { const cb = item.querySelector(".check-plato"); cb.checked = false; cb.dispatchEvent(new Event("change", { bubbles: true })); return; }
    if (n > 30) n = 30;
    t.value = n;
    let grupo = filas(g);
    while (grupo.length > n) { grupo[grupo.length - 1].remove(); grupo = filas(g); }
    let ultimo = grupo[grupo.length - 1];
    const antes = grupo.length;
    while (grupo.length < n) {
      const c = item.cloneNode(true);
      c.classList.add("extra");
      const o = item.querySelectorAll("select"), nu = c.querySelectorAll("select");
      o.forEach((sel, k) => { nu[k].selectedIndex = sel.selectedIndex; });
      c.querySelector(".check-plato").checked = true;
      c.querySelector(".num-platos").remove();
      const cant = c.querySelector(".cantidad"); cant.disabled = false; cant.value = 1;
      const d = c.querySelector(".descripcion"); if (d) d.style.display = "block";
      ultimo.after(c); ultimo = c; grupo = filas(g);
    }
    numerar(g); calcularTotal();
    if (n > antes) avisar("👇 Elige las papas y la bebida de cada combo (Plato 1, Plato 2…).");
  }
});


// ===== CANTIDAD: al tocar el número se borra para escribir directo =====
document.addEventListener("focusin", (e) => {
  const t = e.target;
  if (t.matches && t.matches(".cantidad, .num-platos") && !t.disabled) { t.dataset.prev = t.value; t.value = ""; }
});
document.addEventListener("focusout", (e) => {
  const t = e.target;
  if (t.matches && t.matches(".cantidad, .num-platos") && t.value === "") t.value = t.dataset.prev || "1";
});

// ===== BOTÓN ATRÁS DEL TELÉFONO: cierra categorías en vez de salir de la web =====
const abiertas = [];
let ignorarPop = false;
history.pushState({ menu: 1 }, "");
document.addEventListener("click", (e) => {
  const h = e.target.closest("h2[onclick]");
  if (!h) return;
  const sec = h.nextElementSibling;
  if (sec.style.display === "block") { abiertas.push(sec); history.pushState({ cat: 1 }, ""); }
  else { const i = abiertas.indexOf(sec); if (i > -1) { abiertas.splice(i, 1); ignorarPop = true; history.back(); } }
});
window.addEventListener("popstate", () => {
  if (ignorarPop) { ignorarPop = false; return; }
  const sec = abiertas.pop();
  if (sec) { sec.style.display = "none"; return; }
  const total = Number(document.getElementById("totalPedido").value) || 0;
  if (total > 0 && !confirm("¿Salir del menú? Se perderá tu pedido.")) { history.pushState({ menu: 1 }, ""); return; }
  ignorarPop = true; history.back();
});

// ===== ENVÍO POR WHATSAPP =====
document.getElementById("pedidoForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const lineas = [];
  const faltan = [];
  document.querySelectorAll(".check-plato").forEach(cb => {
    if (!cb.checked) return;
    const item = cb.closest(".item");
    const cant = Number(item.querySelector(".cantidad").value) || 0;
    if (cant <= 0) return;
    const sel = item.querySelector(".sabor, .tamano");
    const variante = sel ? " (" + sel.options[sel.selectedIndex].text + ")" : "";
    const co = item.querySelector(".combo-opts");
    if (co && co.style.display === "flex" && !(co.querySelector(".papas").value && co.querySelector(".bebida").value)) faltan.push(co);
    const combo = co && co.style.display === "flex"
      ? " [" + co.querySelector(".papas").value + " + " + co.querySelector(".bebida").value + "]" : "";
    const tagP = (item.querySelector(".plato-n")?.textContent || "").replace(" · ", " – ");
    lineas.push("• " + cant + " x " + cb.value + variante + combo + tagP);
  });
  if (faltan.length) {
    faltan[0].closest(".platos").style.display = "block";
    faltan[0].scrollIntoView({ behavior: "smooth", block: "center" });
    alert("Elige las papas y la bebida de tu combo 🍟🥤");
    return;
  }
  if (lineas.length === 0) { alert("Selecciona al menos un plato 🍔"); return; }
  const v = id => (document.getElementById(id)?.value || "").trim();
  let m = "*NUEVO PEDIDO*\n\n";
  m += "👤 Nombre: " + v("nombre") + "\n📞 Teléfono: " + v("telefono") + "\n";

  m += "\n🍽️ *Pedido:*\n" + lineas.join("\n") + "\n\n";
  m += "📦 Entrega: " + v("tipoEntrega") + "\n";
  if (v("tipoEntrega") === "A domicilio") {
    m += "📍 Dirección: " + v("direccion") + "\n";
    m += "ℹ️ El costo del domicilio depende del barrio y se cuadra por WhatsApp.\n";
  }
  if (v("tipoEntrega") === "Comer dentro del local") m += "🔢 Mesa: " + v("numeroMesa") + "\n";
  m += "💰 Pago: " + v("tipoPago") + "\n";
  if (v("tipoPago") === "Efectivo") m += "💵 Paga con: " + v("efectivoCliente") + "\n";
  if (v("especificaciones")) m += "📒 Especificaciones: " + v("especificaciones") + "\n";
  m += "\n💸 *Total: " + document.getElementById("total").innerText + "*";

  const btn = e.target.querySelector(".btn");
  btn.disabled = true;
  setTimeout(() => { btn.disabled = false; }, 5000);

  // ===== GUARDAR EN GOOGLE SHEETS (vía Google Forms) =====
  const datos = new FormData();
  datos.append("entry.868603595", v("nombre"));
  datos.append("entry.1601747834", v("telefono"));
  datos.append("entry.597189782", lineas.join(" | "));
  datos.append("entry.1752418950", v("tipoEntrega"));
  datos.append("entry.892822937", v("tipoEntrega") === "A domicilio" ? v("direccion") : (v("tipoEntrega") === "Comer dentro del local" ? "Mesa " + v("numeroMesa") : ""));
  datos.append("entry.1602016697", v("tipoPago"));
  datos.append("entry.843163107", v("efectivoCliente"));
  datos.append("entry.996232161", v("especificaciones"));
  datos.append("entry.887289531", document.getElementById("totalPedido").value);
  fetch(FORM_URL, { method: "POST", mode: "no-cors", body: datos, keepalive: true }).catch(() => {});

  // Pausa corta para que el envío a Sheets salga antes de abrir WhatsApp
  setTimeout(() => {
    window.location.href = "https://wa.me/" + NUMERO_WHATSAPP + "?text=" + encodeURIComponent(m);
  }, 400);
});