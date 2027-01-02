/* ==========================================================================
   REVOLUTION MÓVIL - LÓGICA DE GESTIÓN POS (CLON EXACTO PUNTOMAX)
   ========================================================================== */

// --- INICIALIZACIÓN DE SUPABASE EN TIEMPO REAL ---
const supabaseUrl = 'https://zyrnibubaphtkuviwvpn.supabase.co';
const supabaseKey = 'sb_publishable_UMk3v9DQQhwvHm_tpnJorw_671FBU9Z';
let supabaseClient;
try {
  supabaseClient = window.supabase.createClient(supabaseUrl, supabaseKey);
  console.log("🚀 Cliente de Supabase inicializado correctamente.");
} catch (e) {
  console.error("Error al inicializar Supabase:", e);
}

function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// --- SISTEMA DE NOTIFICACIONES TIPO TOAST (ELIMINA EL NATIVO "ESTA PÁGINA DICE") ---
function showCustomToast(msg) {
  const safeMsg = String(msg ?? '');
  let toastContainer = document.getElementById('custom-toast-container');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.id = 'custom-toast-container';
    toastContainer.style.cssText = 'position: fixed; top: 25px; right: 25px; z-index: 999999; display: flex; flex-direction: column; gap: 12px; pointer-events: none;';
    document.body.appendChild(toastContainer);
  }

  const toast = document.createElement('div');
  toast.style.cssText = 'background: #1E293B; color: white; border-left: 6px solid #FF6600; padding: 18px 24px; border-radius: 14px; font-size: 16px; font-weight: bold; box-shadow: 0 15px 35px rgba(0,0,0,0.6); pointer-events: auto; display: flex; align-items: center; justify-content: space-between; gap: 18px; min-width: 320px; max-width: 480px; animation: slideInRight 0.3s ease; font-family: sans-serif;';
  
  let icon = '✔';
  if (safeMsg.includes('⚠️') || safeMsg.includes('❌') || safeMsg.includes('incorrecta') || safeMsg.includes('vacío') || safeMsg.includes('menor') || safeMsg.includes('RESTRINGIDO')) {
    toast.style.borderLeftColor = '#EF4444';
    icon = '⚠️';
  } else if (safeMsg.includes('✅') || safeMsg.includes('éxito') || safeMsg.includes('exitosamente')) {
    toast.style.borderLeftColor = '#22C55E';
    icon = '✅';
  }

  toast.innerHTML = `
    <div style="display: flex; align-items: center; gap: 14px;">
      <span style="font-size: 22px;">${icon}</span>
      <span style="line-height: 1.4;">${escHtml(safeMsg).replace(/\n/g, '<br>')}</span>
    </div>
    <button onclick="this.parentElement.remove()" style="background: transparent; border: none; color: #94A3B8; font-size: 20px; cursor: pointer; padding: 0 4px; font-weight: bold;">✕</button>
  `;

  toastContainer.appendChild(toast);

  setTimeout(() => {
    if (toast && toast.parentElement) {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }
  }, 3500);
}

// Sobreescribir alert nativo para que nunca más aparezca "Esta página dice"
window.alert = function(message) {
  showCustomToast(message);
};

// --- BASE DE DATOS LOCAL (20 PRODUCTOS PARA PRUEBAS) ---
let productsDB = [
  { id: 1, code: "ENV:. SYS::217373", group: "ACCESORIOS", area: "BOUTIQUE", name: "CABLE USB PULPO 120W", cat: "cables", price: 7000, stock: 15, min: 3 },
  { id: 2, code: "ENV:. SYS::218164", group: "ACCESORIOS", area: "BOUTIQUE", name: "CABLE MOTOMO TIPO C", cat: "cables", price: 3000, stock: 48, min: 5 },
  { id: 3, code: "ENV:. SYS::217648", group: "ACCESORIOS", area: "BOUTIQUE", name: "CABLE SATA/OTG/C", cat: "cables", price: 10000, stock: 4, min: 1 },
  { id: 4, code: "ENV:. SYS::220430", group: "ACCESORIOS", area: "BOUTIQUE", name: "CABLE CA C DE CORDON 1.2M 60W UAM/UC 07CC", cat: "cables", price: 5000, stock: 38, min: 5 },
  { id: 5, code: "ENV:. SYS::219001", group: "CARGADORES", area: "BOUTIQUE", name: "CARGADOR RAPIDO 20W IPHONE TIPO C", cat: "cargadores", price: 12000, stock: 25, min: 4 },
  { id: 6, code: "ENV:. SYS::219002", group: "CARGADORES", area: "BOUTIQUE", name: "CARGADOR SAMSUNG SUPER FAST CHARGING 25W", cat: "cargadores", price: 14000, stock: 20, min: 4 },
  { id: 7, code: "ENV:. SYS::219003", group: "AUDIO", area: "BOUTIQUE", name: "AUDIFONOS BLUETOOTH INALAMBRICOS TWS PRO", cat: "audio", price: 18000, stock: 12, min: 2 },
  { id: 8, code: "ENV:. SYS::219004", group: "AUDIO", area: "BOUTIQUE", name: "AUDIFONOS CON CABLE JACK 3.5MM BASS", cat: "audio", price: 4500, stock: 30, min: 5 },
  { id: 9, code: "ENV:. SYS::219005", group: "PROTECCION", area: "TALLER", name: "MICA HIDROGEL UV PANTALLA CURVA", cat: "micas", price: 6000, stock: 50, min: 10 },
  { id: 10, code: "ENV:. SYS::219006", group: "PROTECCION", area: "BOUTIQUE", name: "MICA VIDRIO TEMPLADO 9H IPHONE 13 / 14", cat: "micas", price: 3500, stock: 60, min: 10 },
  { id: 11, code: "ENV:. SYS::219007", group: "PROTECCION", area: "BOUTIQUE", name: "CARCASA ANTIGOLPES SILICONA SAMSUNG S23", cat: "carcasas", price: 5000, stock: 22, min: 3 },
  { id: 12, code: "ENV:. SYS::219008", group: "PROTECCION", area: "BOUTIQUE", name: "CARCASA TRANSPARENTE MAGSAFE IPHONE 15 PRO", cat: "carcasas", price: 8000, stock: 18, min: 3 },
  { id: 13, code: "ENV:. SYS::219009", group: "AUDIO", area: "BOUTIQUE", name: "PARLANTE BLUETOOTH PORTATIL RESISTENTE AL AGUA", cat: "audio", price: 22000, stock: 8, min: 2 },
  { id: 14, code: "ENV:. SYS::219010", group: "ENERGIA", area: "BOUTIQUE", name: "BATERIA PORTATIL POWERBANK 10000 MAH", cat: "baterias", price: 15000, stock: 14, min: 2 },
  { id: 15, code: "ENV:. SYS::219011", group: "ENERGIA", area: "BOUTIQUE", name: "BATERIA PORTATIL POWERBANK 20000 MAH CARGA RAPIDA", cat: "baterias", price: 24000, stock: 9, min: 2 },
  { id: 16, code: "ENV:. SYS::219012", group: "ALMACENAMIENTO", area: "BOUTIQUE", name: "MEMORIA MICRO SD 64GB CLASE 10 4K", cat: "memorias", price: 8500, stock: 35, min: 5 },
  { id: 17, code: "ENV:. SYS::219013", group: "ALMACENAMIENTO", area: "BOUTIQUE", name: "MEMORIA MICRO SD 128GB ALTA VELOCIDAD", cat: "memorias", price: 14500, stock: 20, min: 4 },
  { id: 18, code: "ENV:. SYS::219014", group: "ACCESORIOS", area: "BOUTIQUE", name: "SOPORTE MAGNETICO PARA AUTO REJILLA", cat: "accesorios", price: 5500, stock: 28, min: 5 },
  { id: 19, code: "ENV:. SYS::219015", group: "ACCESORIOS", area: "BOUTIQUE", name: "ARO DE LUZ LED 10 PULGADAS CON TRIPODE", cat: "accesorios", price: 16000, stock: 10, min: 2 },
  { id: 20, code: "ENV:. SYS::219016", group: "ACCESORIOS", area: "BOUTIQUE", name: "ADAPTADOR OTG USB A TIPO C ALUMINIO", cat: "accesorios", price: 2500, stock: 45, min: 8 }
];

let ticketCart = [];
let salesHistory = [];
let cajaMovimientos = [];



function safeParseJSON(str, fallback) {
  if (!str || str === 'undefined' || str === 'null') return fallback;
  try {
    return JSON.parse(str);
  } catch (e) {
    console.error("Error parsing JSON:", str, e);
    return fallback;
  }
}
function normalizeDate(dateStr) {
  if (!dateStr) return '';
  dateStr = dateStr.trim();
  if (/^\d{2}-\d{2}-\d{4} \d{2}:\d{2}:\d{2}$/.test(dateStr)) {
    return dateStr;
  }
  try {
    // Si viene de Supabase en formato ISO sin zona horaria, forzar UTC (agregando Z)
    // para que Javascript lo convierta correctamente a la zona horaria del PC (UTC-4)
    if (dateStr.includes('T') && !dateStr.endsWith('Z') && !/[-+]\d{2}:?\d{2}$/.test(dateStr)) {
      dateStr += 'Z';
    }
    let d = new Date(dateStr);
    if (isNaN(d.getTime())) {
      d = new Date(dateStr.replace('T', ' '));
    }
    if (!isNaN(d.getTime())) {
      const day = String(d.getDate()).padStart(2, '0');
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const year = d.getFullYear();
      const hours = String(d.getHours()).padStart(2, '0');
      const minutes = String(d.getMinutes()).padStart(2, '0');
      const seconds = String(d.getSeconds()).padStart(2, '0');
      return `${day}-${month}-${year} ${hours}:${minutes}:${seconds}`;
    }
  } catch (e) {
    console.error("Error parsing date:", dateStr, e);
  }
  return dateStr;
}

let currentKeypadTarget = 'pin';
let currentFolioNumber = 1000001;

// --- RELOJ Y FECHA EN TIEMPO REAL PARA EL ENCABEZADO ---
function updateLiveSystemClock() {
  const clockEl = document.getElementById('live-system-date-clock');
  if (!clockEl) return;
  const now = new Date();
  const days = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
  const months = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
  const dayName = days[now.getDay()];
  const dayNum = String(now.getDate()).padStart(2, '0');
  const monthName = months[now.getMonth()];
  const yearNum = now.getFullYear();
  const timeStr = now.toLocaleTimeString('es-CL');
  clockEl.textContent = `${dayName} ${dayNum} ${monthName} ${yearNum} - ${timeStr}`;
}
setInterval(updateLiveSystemClock, 1000);

// --- SINCRONIZACIÓN AUTOMÁTICA CON LA FECHA, MES Y AÑO ACTUAL DEL DÍA ---
function syncCurrentDateToAllSystem() {
  const now = new Date();
  const currentYear = String(now.getFullYear());
  const currentMonthNum = String(now.getMonth() + 1).padStart(2, '0');
  const monthNames = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
  const currentMonthName = monthNames[now.getMonth()];
  
  const currentDay = now.getDate();
  const currentDayNumStr = String(currentDay).padStart(2, '0');
  const currentDayTextStr = `Día ${currentDay}`;

  // 1. Sincronizar en Reportes / Historial de Boletas (history-view)
  const histDay = document.getElementById('history-day-select');
  if (histDay) histDay.value = currentDayNumStr;

  const histMonth = document.getElementById('history-month-select');
  if (histMonth) histMonth.value = currentMonthNum;

  const histYear = document.getElementById('history-year-select');
  if (histYear) {
    let exists = false;
    for (let i = 0; i < histYear.options.length; i++) {
      if (histYear.options[i].value === currentYear) exists = true;
    }
    if (!exists) {
      const opt = document.createElement('option');
      opt.value = currentYear;
      opt.textContent = currentYear;
      histYear.insertBefore(opt, histYear.firstChild);
    }
    histYear.value = currentYear;
  }

  // 2. Sincronizar en Control de Caja (controlbox-view)
  const ctrlDay = document.getElementById('control-day-select');
  if (ctrlDay) {
    for (let i = 0; i < ctrlDay.options.length; i++) {
      if (ctrlDay.options[i].textContent.trim() === currentDayTextStr) {
        ctrlDay.selectedIndex = i;
        break;
      }
    }
  }

  const ctrlMonth = document.getElementById('control-month-select');
  if (ctrlMonth) {
    for (let i = 0; i < ctrlMonth.options.length; i++) {
      if (ctrlMonth.options[i].textContent.trim() === currentMonthName) {
        ctrlMonth.selectedIndex = i;
        break;
      }
    }
  }

  const ctrlYear = document.getElementById('control-year-select');
  if (ctrlYear) {
    let exists = false;
    for (let i = 0; i < ctrlYear.options.length; i++) {
      if (ctrlYear.options[i].textContent.trim() === currentYear) exists = true;
    }
    if (!exists) {
      const opt = document.createElement('option');
      opt.textContent = currentYear;
      ctrlYear.insertBefore(opt, ctrlYear.firstChild);
    }
    for (let i = 0; i < ctrlYear.options.length; i++) {
      if (ctrlYear.options[i].textContent.trim() === currentYear) {
        ctrlYear.selectedIndex = i;
        break;
      }
    }
  }

  // 3. Sincronizar fecha inicial por defecto en Cartola de Movimientos si hay fila estática de Apertura
  const cartolaFirstDate = document.querySelector('#cartola-table-body tr td:first-child');
  if (cartolaFirstDate && cartolaFirstDate.textContent.includes('-202')) {
    cartolaFirstDate.textContent = `${currentDayNumStr}-${currentMonthNum}-${currentYear} 09:00:00`;
  }
}

// --- CONFIGURACIÓN EN LA NUBE (cPANEL / MySQL) Y RESPALDO LOCAL ---
let systemCloudConfig = {
  empresa_nombre: "Revolution Movil",
  empresa_rut: "77.424.543-K",
  empresa_direccion: "Av. Providencia 1234, Santiago",
  empresa_telefono: "+56 9 1234 5678",
  empresa_logo: "",
  boleta_header: "REVOLUTION MOVIL\nRUT: 77.424.543-K\nAv. Providencia 1234, Santiago\nTel: +56 9 1234 5678",
  boleta_footer: "¡Gracias por su preferencia!\nVuelva pronto."
};

// Helper para descargar TODOS los productos de Supabase sin el límite de 1.000 filas por página
async function fetchAllSupabaseProducts(client) {
  let allProducts = [];
  let from = 0;
  const pageSize = 1000;
  while (true) {
    const { data, error } = await client
      .from('productos')
      .select('*')
      .order('id', { ascending: true })
      .range(from, from + pageSize - 1);
    if (error) throw error;
    if (!data || data.length === 0) break;
    allProducts = allProducts.concat(data);
    if (data.length < pageSize) break;
    from += pageSize;
  }
  return allProducts;
}

// Helper para obtener el sufijo único de sucursal en los folios de venta
function getBranchSuffix(localName) {
  const norm = (localName || 'POS').trim().toUpperCase().replace(/\s+/g, ' ');
  if (norm.includes('3018 C')) return 'ALMC';
  if (norm.includes('ALMENDROS')) return 'ALM';
  if (norm.includes('FERIA')) return 'FER';
  return norm.substring(0, 3).replace(/[^A-Z]/g, '') || 'RM';
}

// Sincronizar correlativo independiente por sucursal para evitar colisiones entre locales
async function syncBranchFolioCounter(localName) {
  if (!supabaseClient) return;
  try {
    const suffix = getBranchSuffix(localName || currentUserLocal);
    const { data: lastBranchSale } = await supabaseClient
      .from('ventas')
      .select('folio, id')
      .ilike('folio', '%-' + suffix + '%')
      .order('id', { ascending: false })
      .limit(1);
    if (lastBranchSale && lastBranchSale.length > 0) {
      const lastFolio = lastBranchSale[0].folio || '';
      const match = lastFolio.match(/RM-(\d+)/i) || lastFolio.match(/\d+/);
      if (match) {
        const nextNum = parseInt(match[1] || match[0], 10) + 1;
        if (!isNaN(nextNum)) {
          currentFolioNumber = Math.max(1000001, nextNum);
          console.log(`📈 Correlativo independiente [${suffix}] configurado en: ${currentFolioNumber}`);
        }
      }
    }
  } catch (e) {
    console.warn("⚠️ No se pudo inicializar correlativo por sucursal:", e);
  }
}

// Ajuste atómico (CAS) de stock en Supabase para no sobrescribir cambios simultáneos desde celular u otra caja
async function adjustCloudProductStock(prodId, deltaQty) {
  if (!supabaseClient || !prodId || prodId <= 0 || !deltaQty) return null;
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const { data: fresh, error: errGet } = await supabaseClient
        .from('productos')
        .select('stock')
        .eq('id', prodId)
        .single();
      if (errGet || !fresh) break;
      const currentCloudStock = parseInt(fresh.stock) || 0;
      const newStock = Math.max(0, currentCloudStock + deltaQty);
      const { data: updated, error: errUpd } = await supabaseClient
        .from('productos')
        .update({ stock: newStock })
        .eq('id', prodId)
        .eq('stock', fresh.stock)
        .select('stock');
      if (!errUpd && updated && updated.length > 0) {
        const localProd = productsDB.find(p => p.id === prodId);
        if (localProd) {
          localProd.stock = newStock;
          localStorage.setItem('rm_products_db', JSON.stringify(productsDB));
        }
        return newStock;
      }
      await new Promise(r => setTimeout(r, 120 * (attempt + 1)));
    } catch (e) {
      console.warn('⚠️ Reintentando ajuste atómico de stock:', e);
      await new Promise(r => setTimeout(r, 120 * (attempt + 1)));
    }
  }
  console.warn(`⚠️ No se pudo completar ajuste atómico CAS para producto #${prodId} (delta: ${deltaQty}). Se omite sobrescritura ciega.`);
  return null;
}

async function initCloudSync() {
  try {
    // 1. Obtener Configuración
    const { data: configRows, error: errConfig } = await supabaseClient.from('configuracion').select('clave, valor');
    if (errConfig) throw errConfig;
    if (configRows && configRows.length > 0) {
      const config = {};
      configRows.forEach(r => config[r.clave] = r.valor);
      systemCloudConfig = { ...systemCloudConfig, ...config };
      localStorage.setItem('rm_cloud_config', JSON.stringify(systemCloudConfig));
    }

    // 2. Obtener Usuarios Activos
    const { data: usuarios, error: errUsers } = await supabaseClient.from('usuarios').select('*').eq('activo', 1);
    if (errUsers) throw errUsers;
    if (usuarios && usuarios.length > 0) {
      usersDB = usuarios.map(u => ({
        id: u.id,
        pin: u.pin,
        name: u.nombre,
        role: u.rol,
        local_nombre: u.local_nombre || "SANTIAGO",
        local_direccion: u.local_direccion || "Av. Providencia 1234, Santiago",
        local_telefono: u.local_telefono || "+56 9 1234 5678",
        clave_movil_inventario: u.clave_movil_inventario || ""
      }));
      localStorage.setItem('rm_users_db', JSON.stringify(usersDB));
    }

    // 3. Obtener Productos / Inventario (Paginado sin límite de 1.000)
    const productos = await fetchAllSupabaseProducts(supabaseClient);
    if (productos) {
      productsDB = productos.map(p => ({
        id: p.id,
        code: p.codigo || `SYS::${p.id}`,
        barcode: p.codigo_barras || "",
        group: p.categoria ? p.categoria.toUpperCase() : "GENERAL",
        area: "BOUTIQUE",
        name: p.nombre,
        cat: p.categoria ? p.categoria.toLowerCase() : "general",
        price: parseInt(p.precio) || 0,
        stock: parseInt(p.stock) || 0,
        min: (p.stock_minimo !== undefined && p.stock_minimo !== null && !isNaN(parseInt(p.stock_minimo))) ? parseInt(p.stock_minimo) : 2,
        img: p.imagen || "",
        cost: parseInt(p.precio_costo) || 0,
        precio_tienda: parseInt(p.precio_tienda) || 0,
        precio_tienda_mayorista: parseInt(p.precio_tienda_mayorista) || 0,
        local: p.local_nombre || "SANTIAGO",
        user: p.cajera || "Sheyla"
      }));
      localStorage.setItem('rm_products_db', JSON.stringify(productsDB));
      renderInventory();
      if (typeof renderPosCatalog === 'function') renderPosCatalog();
    }

    // 4. Obtener Ventas Recientes (leer respaldo local ANTES de sobrescribirlo para poder reconciliar)
    const prevLocalHistory = safeParseJSON(localStorage.getItem('rm_sales_history'), []);
    const { data: ventas, error: errSales } = await supabaseClient.from('ventas').select('*').order('id', { ascending: false }).limit(300);
    if (errSales) throw errSales;
    if (ventas) {
      salesHistory = ventas.map(v => {
        let itemsArr = [];
        try { itemsArr = JSON.parse(v.detalle_json || '[]'); } catch(e){}
        return {
          id: v.id,
          folio: v.folio || `RM-${v.id}`,
          date: normalizeDate(v.creado_en),
          user: v.cajera || 'Sheyla',
          doc: (v.folio && v.folio.includes('RM')) ? 'NOTA DE VENTA' : 'BOLETA',
          total: parseInt(v.total) || 0,
          status: v.estado || 'EMITIDO',
          pay: v.metodo_pago || 'EFECTIVO',
          items: itemsArr
        };
      });
      localStorage.setItem('rm_sales_history', JSON.stringify(salesHistory));
    }

    // 5. Obtener Movimientos de Caja
    const { data: movimientos, error: errCaja } = await supabaseClient.from('caja_movimientos').select('*').order('id', { ascending: false }).limit(300);
    if (errCaja) throw errCaja;
    if (movimientos) {
      cajaMovimientos = movimientos.map(m => ({
        id: m.id,
        date: normalizeDate(m.creado_en),
        user: m.cajera || 'Sheyla',
        type: m.tipo || 'VENTA',
        desc: m.motivo || '',
        monto: parseInt(m.monto) || 0
      }));
      localStorage.setItem('rm_caja_movimientos', JSON.stringify(cajaMovimientos));
    }

    // Reconciliar ventas huérfanas de las últimas 48h que no llegaron a Supabase
    try {
      const cutoffTs = Date.now() - (48 * 3600 * 1000);
      if (Array.isArray(prevLocalHistory) && prevLocalHistory.length > 0) {
        const missingSales = prevLocalHistory.filter(localSale => {
          if (!localSale || localSale.id) return false; // Solo ventas creadas localmente sin ID en nube
          const saleTs = getEventTimestamp(localSale.date);
          if (saleTs > 0 && saleTs < cutoffTs) return false;
          const exists = salesHistory.some(s =>
            (localSale.folio && s.folio === localSale.folio) ||
            (s.date === localSale.date && s.total === localSale.total)
          );
          return !exists;
        });

        if (missingSales.length > 0) {
          console.log("⚠️ Se detectaron " + missingSales.length + " ventas locales no sincronizadas. Iniciando conciliación...");
          const branchSuffix = getBranchSuffix(currentUserLocal);
          for (const localSale of missingSales) {
            const originalFolio = localSale.folio || '';
            if (!originalFolio.includes('-')) {
              localSale.folio = `RM-${currentFolioNumber++}-${branchSuffix}`;
            }
            const skipCaja = cajaMovimientos.some(m => m.desc && originalFolio && m.desc.includes(originalFolio));
            syncCloudSale(localSale, skipCaja);
            salesHistory.unshift(localSale);
          }
          localStorage.setItem('rm_sales_history', JSON.stringify(salesHistory));
        }
      }
    } catch (e) {
      console.error("❌ Error en la conciliación de ventas:", e);
    }

    console.log("✅ Sincronizado en vivo con Supabase Cloud.");
  } catch (err) {
    console.warn("⚡ Modo Local Espejo activo (sin conexión Supabase o sin internet). Usando localStorage:", err);
    systemCloudConfig = safeParseJSON(localStorage.getItem('rm_cloud_config'), systemCloudConfig);
    usersDB = safeParseJSON(localStorage.getItem('rm_users_db'), usersDB);
    productsDB = safeParseJSON(localStorage.getItem('rm_products_db'), productsDB);
    salesHistory = safeParseJSON(localStorage.getItem('rm_sales_history'), salesHistory);
    cajaMovimientos = safeParseJSON(localStorage.getItem('rm_caja_movimientos'), cajaMovimientos);
  }
  applyCloudBranding();
  renderHistory();
  updateControlTotals();
  if (typeof renderCartola === 'function') renderCartola();

  // 4. Restaurar sesión activa y carrito en curso si recargaron la página (F5 / Actualizar)
  const savedPin = localStorage.getItem('rm_logged_user_pin');
  if (savedPin) {
    const foundUser = usersDB.find(u => u.pin === savedPin && String(u.role || '').toLowerCase() !== 'tecnico');
    if (foundUser) {
      currentUserRole = foundUser.role;
      currentUserName = foundUser.name;
      currentUserLocal = foundUser.local_nombre || "SANTIAGO";
      currentUserDireccion = foundUser.local_direccion || systemCloudConfig.empresa_direccion;
      currentUserTelefono = foundUser.local_telefono || systemCloudConfig.empresa_telefono;
      applyRolePermissions();
      applyCloudBranding();
      const savedView = localStorage.getItem('rm_current_view') || 'menu-view';
      showView(savedView);
      syncBranchFolioCounter(currentUserLocal);
    }
  }
  const savedCart = localStorage.getItem('rm_active_cart');
  if (savedCart) {
    try {
      ticketCart = JSON.parse(savedCart);
      renderTicket();
    } catch(e) {}
  }
}

function applyCloudBranding() {
  const brandNames = document.querySelectorAll('.brand-company-name');
  brandNames.forEach(el => el.textContent = systemCloudConfig.empresa_nombre || "Revolution Movil");
  
  const logoImg = document.getElementById('top-bar-logo-img');
  if (logoImg && systemCloudConfig.empresa_logo) {
    logoImg.src = systemCloudConfig.empresa_logo;
    logoImg.style.display = 'inline-block';
  }

  const storeLocationEl = document.getElementById('receipt-store-location');
  if (storeLocationEl) {
    storeLocationEl.textContent = (typeof currentUserLocal !== 'undefined' && currentUserLocal) ? currentUserLocal.toUpperCase() : "SANTIAGO";
  }

  const fiscalHeader = document.getElementById('receipt-fiscal-header');
  if (fiscalHeader) {
    const dateTimeText = document.getElementById('receipt-date-time') ? document.getElementById('receipt-date-time').textContent : `FECHA EMISIÓN: ${new Date().toLocaleString('es-CL')}`;
    const dirText = (typeof currentUserDireccion !== 'undefined' && currentUserDireccion) ? currentUserDireccion : "LOS ALAMOS LT 2 3057 ESQ R PEREZ OPAZO FERIA SANTIAGO, ALTO HOSPICIO";
    const telText = (typeof currentUserTelefono !== 'undefined' && currentUserTelefono) ? currentUserTelefono : "";
    const telHtml = telText ? `<br>TEL: ${escHtml(telText)}` : "";
    
    fiscalHeader.innerHTML = `
      <div style="font-weight: bold; font-size: 13px; margin-bottom: 4px;">SOCIEDAD BARTOLO Y CORDOVA SPA</div>
      <div style="line-height: 1.4; font-size: 12px;">
        R.U.T. 77.424.543-K<br>
        GIRO: VENTA Y REPARACION DE CELULARES Y ACCESORIOS<br>
        ${escHtml(dirText)}${telHtml}
      </div>
      <div id="receipt-date-time" style="margin-top: 10px; font-weight: bold;">${escHtml(dateTimeText)}</div>
    `;
  }

  const fiscalFooter = document.getElementById('receipt-fiscal-footer');
  if (fiscalFooter) {
    const footerText = systemCloudConfig.boleta_footer || "¡Gracias por su preferencia!\nVuelva pronto.";
    fiscalFooter.innerHTML = escHtml(footerText).replace(/\n/g, '<br>');
  }
}

async function syncCloudSale(saleObj, skipCaja = false, fromQueue = false) {
  try {
    if (!navigator.onLine) {
      if (!fromQueue && typeof enqueuePendingSale === 'function') enqueuePendingSale(saleObj, skipCaja);
      return false;
    }
    let finalFolio = saleObj.folio || `RM-${currentFolioNumber++}`;
    const isoNow = new Date().toISOString();
    
    // A. Insertar Venta con reintento si existe colisión de folio
    let { error: errInsert } = await supabaseClient.from('ventas').insert({
      folio: finalFolio,
      cajera: saleObj.user || currentUserName || 'Sheyla',
      total: saleObj.total || 0,
      metodo_pago: saleObj.pay || 'EFECTIVO',
      estado: saleObj.status || 'EMITIDO',
      detalle_json: JSON.stringify(saleObj.items || []),
      creado_en: isoNow
    });

    if (errInsert) {
      console.warn("⚠️ Colisión de folio al guardar venta, reintentando con sufijo único...", errInsert);
      const branchCode = getBranchSuffix(currentUserLocal);
      finalFolio = `${finalFolio}-${branchCode}${Date.now().toString().slice(-4)}`;
      saleObj.folio = finalFolio;
      const retryRes = await supabaseClient.from('ventas').insert({
        folio: finalFolio,
        cajera: saleObj.user || currentUserName || 'Sheyla',
        total: saleObj.total || 0,
        metodo_pago: saleObj.pay || 'EFECTIVO',
        estado: saleObj.status || 'EMITIDO',
        detalle_json: JSON.stringify(saleObj.items || []),
        creado_en: isoNow
      });
      if (retryRes && retryRes.error) {
        console.error("❌ Error final al insertar venta:", retryRes.error);
        if (!fromQueue && typeof enqueuePendingSale === 'function') enqueuePendingSale(saleObj, skipCaja);
        return false;
      }
    }

    // B. Insertar Movimiento de Caja (verificando error y encolando offline si falla)
    if (!skipCaja) {
      const cajaPayload = {
        type: 'VENTA',
        monto: saleObj.total || 0,
        motivo: "VENTA " + (saleObj.doc || 'BOLETA') + " #" + finalFolio,
        user: saleObj.user || currentUserName || 'Sheyla',
        creado_en: isoNow
      };
      const { error: errCaja } = await supabaseClient.from('caja_movimientos').insert({
        tipo: cajaPayload.type,
        monto: cajaPayload.monto,
        motivo: cajaPayload.motivo,
        cajera: cajaPayload.user,
        creado_en: cajaPayload.creado_en
      });
      if (errCaja && typeof enqueuePendingCaja === 'function') {
        console.warn("⚠️ Movimiento de caja de venta encolado para reintento:", errCaja);
        enqueuePendingCaja(cajaPayload);
      }
    }

    // C. Descontar Stock de Productos en Supabase de forma atómica (CAS)
    if (saleObj.items && Array.isArray(saleObj.items)) {
      for (const item of saleObj.items) {
        if (item.id && item.id > 0) {
          const qty = parseInt(item.qty) || 1;
          const currentStock = await adjustCloudProductStock(item.id, -qty);
          
          // Registrar auditoría de venta para trazabilidad absoluta
          registrarAuditoria(item.id, item.name, "VENTA", `Venta #${finalFolio}: Descontada(s) ${qty} unidad(es). Stock restante: ${currentStock ?? 0}`);
        }
      }
    }
    if (typeof updateNetStatusBadge === 'function') updateNetStatusBadge();
    return true;
  } catch (err) {
    console.error("Error al registrar venta en Supabase:", err);
    if (!fromQueue && typeof enqueuePendingSale === 'function') enqueuePendingSale(saleObj, skipCaja);
    return false;
  }
}

async function syncCloudCaja(cajaObj, fromQueue = false) {
  const payload = {
    type: cajaObj.type || 'RETIRO',
    monto: cajaObj.monto || 0,
    motivo: cajaObj.motivo || cajaObj.desc || 'Movimiento de caja',
    user: cajaObj.user || currentUserName || 'Sheyla',
    creado_en: cajaObj.creado_en || new Date().toISOString()
  };
  try {
    if (!navigator.onLine || typeof supabaseClient === 'undefined') {
      if (!fromQueue && typeof enqueuePendingCaja === 'function') enqueuePendingCaja(payload);
      return false;
    }
    const { error } = await supabaseClient.from('caja_movimientos').insert({
      tipo: payload.type,
      monto: payload.monto,
      motivo: payload.motivo,
      cajera: payload.user,
      creado_en: payload.creado_en
    });
    if (error) throw error;
    return true;
  } catch (err) {
    console.error("Error al guardar movimiento de caja en Supabase:", err);
    if (!fromQueue && typeof enqueuePendingCaja === 'function') enqueuePendingCaja(payload);
    return false;
  }
}


// --- TRAZABILIDAD Y AUDITORÍA DE INVENTARIO EN SUPABASE ---
async function registrarAuditoria(prodId, prodName, accion, detalle) {
  try {
    const user = typeof currentUserName !== 'undefined' ? currentUserName : "ADMIN/SHEYLA";
    const local = typeof currentUserLocal !== 'undefined' ? currentUserLocal : "SANTIAGO";
    
    await supabaseClient.from('inventario_auditoria').insert({
      producto_id: prodId,
      producto_nombre: prodName,
      cajera: user,
      local_nombre: local,
      accion: accion,
      detalle: detalle
    });
    console.log("🔒 Auditoría registrada en la nube:", accion, prodName);
  } catch (err) {
    console.error("Error al registrar auditoría:", err);
  }
}

async function syncCloudProduct(prodObj, isNew = false) {
  try {
    const code = prodObj.code || prodObj.codigo || '';
    const barcode = prodObj.barcode || prodObj.codigo_barras || null;
    const name = prodObj.name || prodObj.nombre || '';
    const cat = prodObj.cat || prodObj.categoria || 'GENERAL';
    const price = parseInt(prodObj.price || prodObj.precio) || 0;
    const stock = parseInt(prodObj.stock) || 0;
    const min = (prodObj.min !== undefined && prodObj.min !== null && !isNaN(parseInt(prodObj.min))) ? parseInt(prodObj.min) : ((prodObj.stock_minimo !== undefined && prodObj.stock_minimo !== null && !isNaN(parseInt(prodObj.stock_minimo))) ? parseInt(prodObj.stock_minimo) : 2);
    const img = prodObj.img || prodObj.imagen || '';
    const costo = parseInt(prodObj.cost || prodObj.precio_costo) || 0;
    const tienda = parseInt(prodObj.precio_tienda) || 0;
    const tienda_mayorista = parseInt(prodObj.precio_tienda_mayorista) || 0;
    const local = prodObj.local || prodObj.local_nombre || 'SANTIAGO';
    const user = prodObj.user || prodObj.cajera || 'Sheyla';
    const id = prodObj.id;

    if (id && !isNew) {
      const { error: errUpsert } = await supabaseClient.from('productos').upsert({
        id: id,
        codigo: code,
        codigo_barras: barcode,
        nombre: name,
        categoria: cat.toUpperCase(),
        precio: price,
        stock: stock,
        stock_minimo: min,
        imagen: img,
        precio_costo: costo,
        precio_tienda: tienda,
        precio_tienda_mayorista: tienda_mayorista,
        local_nombre: local,
        cajera: user
      });
      if (errUpsert) throw errUpsert;
    } else {
      const { data, error } = await supabaseClient.from('productos').insert({
        codigo: code,
        codigo_barras: barcode,
        nombre: name,
        categoria: cat.toUpperCase(),
        precio: price,
        stock: stock,
        stock_minimo: min,
        imagen: img,
        precio_costo: costo,
        precio_tienda: tienda,
        precio_tienda_mayorista: tienda_mayorista,
        local_nombre: local,
        cajera: user
      }).select('id');

      if (error) throw error;

      if (data && data.length > 0) {
        const generatedId = data[0].id;
        const localProd = productsDB.find(p => p.code === code && (p.local || '').trim().toUpperCase() === (local || '').trim().toUpperCase());
        if (localProd) {
          localProd.id = generatedId;
          localStorage.setItem('rm_products_db', JSON.stringify(productsDB));
          console.log("📈 ID de producto sincronizado con la nube:", generatedId);
        }
      }
    }
  } catch (err) {
    console.error("Error al guardar producto en Supabase:", err);
  }
}

// --- INICIALIZACIÓN ---
document.addEventListener('DOMContentLoaded', () => {
  // 1. Cargar datos locales inmediatamente (Offline-first / Instantáneo)
  systemCloudConfig = safeParseJSON(localStorage.getItem('rm_cloud_config'), systemCloudConfig);
  usersDB = safeParseJSON(localStorage.getItem('rm_users_db'), usersDB);
  productsDB = safeParseJSON(localStorage.getItem('rm_products_db'), productsDB);
  salesHistory = safeParseJSON(localStorage.getItem('rm_sales_history'), salesHistory);
  cajaMovimientos = safeParseJSON(localStorage.getItem('rm_caja_movimientos'), cajaMovimientos);

  // Validaciones defensivas de tipo array para evitar crasheos por datos locales corruptos
  if (!Array.isArray(usersDB)) usersDB = [];
  if (!Array.isArray(productsDB)) productsDB = [];
  if (!Array.isArray(salesHistory)) salesHistory = [];
  if (!Array.isArray(cajaMovimientos)) cajaMovimientos = [];

  // 2. Restaurar sesión activa de inmediato para evitar que mande al login al presionar F5
  const savedPin = localStorage.getItem('rm_logged_user_pin');
  if (savedPin && Array.isArray(usersDB) && usersDB.length > 0) {
    const foundUser = usersDB.find(u => u.pin === savedPin && String(u.role || '').toLowerCase() !== 'tecnico');
    if (foundUser) {
      currentUserRole = foundUser.role;
      currentUserName = foundUser.name;
      currentUserLocal = foundUser.local_nombre || "SANTIAGO";
      currentUserDireccion = foundUser.local_direccion || systemCloudConfig.empresa_direccion;
      currentUserTelefono = foundUser.local_telefono || systemCloudConfig.empresa_telefono;
      applyRolePermissions();
      applyCloudBranding();
      const savedView = localStorage.getItem('rm_current_view') || 'menu-view';
      showView(savedView);
      syncBranchFolioCounter(currentUserLocal);
    }
  }

  // 3. Cargar carrito guardado
  ticketCart = safeParseJSON(localStorage.getItem('rm_active_cart'), []);

  // 4. Renderizar vistas con los datos cargados locales
  renderInventory();
  renderHistory();
  renderTicket();
  updateControlTotals();
  updateStockAlertCount();
  syncCurrentDateToAllSystem();
  updateLiveSystemClock();
  if (typeof renderCartola === 'function') renderCartola();

  // Ocultar botones de Pantalla Completa dinámicamente si estamos en el ejecutable nativo WebView2
  if (window.chrome && window.chrome.webview) {
    try {
      const fsElements = document.querySelectorAll('[onclick^="toggleFullScreen"]');
      fsElements.forEach(el => {
        el.style.display = 'none';
      });
      console.log("🖥️ Ejecutándose en wrapper nativo WebView2. Botones de pantalla completa ocultos.");
    } catch (e) {
      console.error("Error al ocultar botones de pantalla completa nativa:", e);
    }
  }

  // 5. Sincronizar en segundo plano con la nube y activar Tiempo Real
  initCloudSync().then(() => {
    if (supabaseClient) {
      // Helper para mapear 1 producto de Realtime sin recargar los 1.000+ productos
      const mapRealtimeProduct = (p) => ({
        id: p.id,
        code: p.codigo || `SYS::${p.id}`,
        barcode: p.codigo_barras || "",
        group: p.categoria ? p.categoria.toUpperCase() : "GENERAL",
        area: "BOUTIQUE",
        name: p.nombre,
        cat: p.categoria ? p.categoria.toLowerCase() : "general",
        price: parseInt(p.precio) || 0,
        stock: parseInt(p.stock) || 0,
        min: (p.stock_minimo !== undefined && p.stock_minimo !== null && !isNaN(parseInt(p.stock_minimo))) ? parseInt(p.stock_minimo) : 2,
        img: p.imagen || "",
        cost: parseInt(p.precio_costo) || 0,
        precio_tienda: parseInt(p.precio_tienda) || 0,
        precio_tienda_mayorista: parseInt(p.precio_tienda_mayorista) || 0,
        local: p.local_nombre || "SANTIAGO",
        user: p.cajera || "Sheyla"
      });
      let rtProdRenderTimer = null;
      let rtProdFullTimer = null;
      let rtVentasTimer = null;
      let rtCajaTimer = null;
      const scheduleProdRender = () => {
        clearTimeout(rtProdRenderTimer);
        rtProdRenderTimer = setTimeout(() => {
          localStorage.setItem('rm_products_db', JSON.stringify(productsDB));
          renderInventory();
          if (typeof renderPosCatalog === 'function') renderPosCatalog();
        }, 400);
      };

      // A. Canal de Productos (Incremental + debounce)
      supabaseClient.channel('public:productos')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'productos' }, async (payload) => {
          try {
            const ev = payload && payload.eventType;
            if ((ev === 'INSERT' || ev === 'UPDATE') && payload.new && payload.new.id) {
              const mapped = mapRealtimeProduct(payload.new);
              const idx = productsDB.findIndex(x => x.id === mapped.id);
              if (idx >= 0) productsDB[idx] = mapped;
              else productsDB.push(mapped);
              scheduleProdRender();
              if (ev === 'INSERT') showCustomToast("🔄 Nuevo producto agregado al catálogo.");
              return;
            }
            if (ev === 'DELETE' && payload.old && payload.old.id) {
              productsDB = productsDB.filter(x => x.id !== payload.old.id);
              scheduleProdRender();
              return;
            }
            // Respaldo con debounce si el payload vino incompleto
            clearTimeout(rtProdFullTimer);
            rtProdFullTimer = setTimeout(async () => {
              try {
                const productos = await fetchAllSupabaseProducts(supabaseClient);
                if (productos) {
                  productsDB = productos.map(mapRealtimeProduct);
                  scheduleProdRender();
                }
              } catch (e) {
                console.error("Error al refrescar productos en tiempo real:", e);
              }
            }, 4000);
          } catch (e) {
            console.error("Error al procesar producto Realtime:", e);
          }
        })
        .subscribe();

      // B. Canal de Ventas (Silencioso + debounce 2.5s)
      supabaseClient.channel('public:ventas')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'ventas' }, () => {
          clearTimeout(rtVentasTimer);
          rtVentasTimer = setTimeout(async () => {
            try {
              const { data: ventas } = await supabaseClient.from('ventas').select('*').order('id', { ascending: false }).limit(300);
              if (ventas) {
                salesHistory = ventas.map(v => {
                  let itemsArr = [];
                  try { itemsArr = JSON.parse(v.detalle_json || '[]'); } catch(e){}
                  return {
                    id: v.id,
                    folio: v.folio || `RM-${v.id}`,
                    date: normalizeDate(v.creado_en),
                    user: v.cajera || 'Sheyla',
                    doc: (v.folio && v.folio.includes('RM')) ? 'NOTA DE VENTA' : 'BOLETA',
                    total: parseInt(v.total) || 0,
                    status: v.estado || 'EMITIDO',
                    pay: v.metodo_pago || 'EFECTIVO',
                    items: itemsArr
                  };
                });
                localStorage.setItem('rm_sales_history', JSON.stringify(salesHistory));
                if (typeof renderSalesHistory === 'function') renderSalesHistory();
                if (typeof renderHistory === 'function') renderHistory();
                if (typeof updateControlTotals === 'function') updateControlTotals();
                if (typeof renderCartola === 'function') renderCartola();
              }
            } catch (e) {
              console.error("Error al refrescar ventas en tiempo real:", e);
            }
          }, 2500);
        })
        .subscribe();

      // C. Canal de Caja Movimientos (Silencioso + debounce 2.5s)
      supabaseClient.channel('public:caja_movimientos')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'caja_movimientos' }, () => {
          clearTimeout(rtCajaTimer);
          rtCajaTimer = setTimeout(async () => {
            try {
              const { data: movimientos } = await supabaseClient.from('caja_movimientos').select('*').order('id', { ascending: false }).limit(300);
              if (movimientos) {
                cajaMovimientos = movimientos.map(m => ({
                  id: m.id,
                  date: normalizeDate(m.creado_en),
                  user: m.cajera || 'Sheyla',
                  type: m.tipo || 'VENTA',
                  desc: m.motivo || '',
                  monto: parseInt(m.monto) || 0
                }));
                localStorage.setItem('rm_caja_movimientos', JSON.stringify(cajaMovimientos));
                if (typeof renderCartola === 'function') renderCartola();
                if (typeof updateControlTotals === 'function') updateControlTotals();
              }
            } catch (e) {
              console.error("Error al refrescar caja en tiempo real:", e);
            }
          }, 2500);
        })
        .subscribe();

      // D. Canal de Usuarios (Actualización inmediata de nombres de cajeras y sucursal sin requerir F5)
      supabaseClient.channel('public:usuarios')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'usuarios' }, async () => {
          try {
            const { data: usuarios } = await supabaseClient.from('usuarios').select('*').eq('activo', 1);
            if (usuarios && usuarios.length > 0) {
              usersDB = usuarios.map(u => ({
                id: u.id,
                pin: u.pin,
                name: u.nombre,
                role: u.rol,
                local_nombre: u.local_nombre || "SANTIAGO",
                local_direccion: u.local_direccion || "Av. Providencia 1234, Santiago",
                local_telefono: u.local_telefono || "+56 9 1234 5678",
                clave_movil_inventario: u.clave_movil_inventario || ""
              }));
              localStorage.setItem('rm_users_db', JSON.stringify(usersDB));
              const activePin = localStorage.getItem('rm_logged_user_pin');
              if (activePin) {
                const foundUser = usersDB.find(u => String(u.pin).trim() === String(activePin).trim() && String(u.role || '').toLowerCase() !== 'tecnico');
                if (foundUser) {
                  currentUserRole = foundUser.role;
                  currentUserName = foundUser.name;
                  currentUserLocal = foundUser.local_nombre || "SANTIAGO";
                  currentUserDireccion = foundUser.local_direccion || systemCloudConfig.empresa_direccion;
                  currentUserTelefono = foundUser.local_telefono || systemCloudConfig.empresa_telefono;
                  applyRolePermissions();
                  applyCloudBranding();
                }
              }
              if (typeof renderSalesHistory === 'function') renderSalesHistory();
              if (typeof updateControlTotals === 'function') updateControlTotals();
              if (typeof renderCartola === 'function') renderCartola();
            }
          } catch (e) {
            console.error("Error al refrescar usuarios en tiempo real:", e);
          }
        })
        .subscribe();
    }
  });

  // 6. Reconectar visor de cliente si ya estaba autorizado
  if (navigator.serial) {
    navigator.serial.getPorts().then(async (ports) => {
      if (ports.length > 0) {
        try {
          const savedBaud = parseInt(localStorage.getItem('rm_visor_baudrate')) || 2400;
          const baudSelect = document.getElementById('visor-baudrate');
          if (baudSelect) baudSelect.value = savedBaud;

          const savedProto = localStorage.getItem('rm_visor_protocol') || 'CD5220';
          const protoSelect = document.getElementById('visor-protocol');
          if (protoSelect) protoSelect.value = savedProto;

          serialPort = ports[0];
          await serialPort.open({ baudRate: savedBaud });
          serialWriter = serialPort.writable.getWriter();
          console.log("Reconectado automáticamente al visor de clientes a " + savedBaud + " bps!");
          updateCustomerDisplay(0);
        } catch (err) {
          console.warn("No se pudo reconectar automáticamente al visor:", err);
        }
      }
    });
  }
});

// --- NAVEGACIÓN Y SESIÓN ---
function logoutPos() {
  localStorage.removeItem('rm_logged_user_pin');
  localStorage.removeItem('rm_current_view');
  localStorage.removeItem('rm_active_cart');
  ticketCart = [];
  renderTicket();
  showView('login-view');
  showCustomToast('🔒 Sesión cerrada correctamente.');
}

function toggleFullScreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {
      alert("Para ver en pantalla completa, presiona la tecla F11 de tu teclado o activa el modo pantalla completa en tu navegador.");
    });
  } else {
    if (document.exitFullscreen) document.exitFullscreen();
  }
}

function showView(viewId) {
  document.querySelectorAll('.view-container').forEach(view => {
    view.classList.remove('active');
  });
  
  const target = document.getElementById(viewId);
  if (target) {
    target.classList.add('active');
    window.scrollTo(0, 0);
    localStorage.setItem('rm_current_view', viewId);
    
    if (viewId === 'menu-view') {
      updateStockAlertCount();
      localStorage.setItem('rm_inv_filter_state', 'nombre');
    }
    if (viewId === 'inventory-view') {
      const savedFilter = localStorage.getItem('rm_inv_filter_state') || 'nombre';
      const filterTypeEl = document.getElementById('inv-filter-type');
      if (filterTypeEl) filterTypeEl.value = savedFilter;
      const inputEl = document.getElementById('inv-search-input');
      if (inputEl) inputEl.value = '';
      currentInvPage = 1;
      renderInventory();
    }
    if (viewId === 'history-view') {
      syncCurrentDateToAllSystem();
      renderHistory();
    }
    if (viewId === 'controlbox-view') {
      syncCurrentDateToAllSystem();
      updateControlTotals();
      if (typeof renderCartola === 'function') renderCartola();
    }
  }
}

// --- MODALES ---
function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.style.display = 'flex';
    modal.classList.add('active');
  }
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.style.display = 'none';
    modal.classList.remove('active');
  }
}

// --- TECLADO NUMÉRICO POPUP DE LOGIN ---
function openKeypadModal(targetType) {
  currentKeypadTarget = targetType;
  const title = document.getElementById('keypad-modal-title');
  const screen = document.getElementById('modal-keypad-screen');
  const input = document.getElementById(`input-${targetType}`);
  
  if (title) {
    title.textContent = targetType === 'rut' ? 'TECLADO DE RUT' : 'TECLADO DE ACCESO';
  }
  if (screen && input) {
    screen.textContent = input.value || (targetType === 'pin' ? '••••' : '');
  }
  
  openModal('modal-keypad');
}

function modalKeypadPress(char) {
  const screen = document.getElementById('modal-keypad-screen');
  if (!screen) return;
  
  let current = screen.textContent.replace('••••', '');
  if (current.length < 12) {
    current += char;
    screen.textContent = current;
  }
}

function modalKeypadBackspace() {
  const screen = document.getElementById('modal-keypad-screen');
  if (!screen) return;
  
  let current = screen.textContent.replace('••••', '');
  current = current.slice(0, -1);
  screen.textContent = current || (currentKeypadTarget === 'pin' ? '••••' : '');
}

function modalKeypadAccept() {
  const screen = document.getElementById('modal-keypad-screen');
  let val = screen ? screen.textContent.replace('••••', '') : '';

  const input = document.getElementById(`input-${currentKeypadTarget}`);
  if (screen && input) {
    input.value = val;
    closeModal('modal-keypad');
  } else {
    closeModal('modal-keypad');
  }
}

// Base de datos local de usuarios (cargada desde Supabase / localStorage, sin PINs fijos)
let usersDB = (() => {
  try {
    const parsed = JSON.parse(localStorage.getItem('rm_users_db') || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
})();

let currentUserRole = 'admin'; // 'admin' o 'vendedor'
let currentUserName = 'Sheyla';
let currentUserLocal = 'SANTIAGO';
let currentUserDireccion = 'Av. Providencia 1234, Santiago';
let currentUserTelefono = '+56 9 1234 5678';

function getActiveStoreProducts() {
  // Never show temporary express POS products in inventory
  const realProds = productsDB.filter(p => !p.isExpressTemp);
  if (currentUserRole === 'maestro' || currentUserName === 'Edwin' || currentUserLocal === 'ALL') {
    return realProds;
  }
  return realProds.filter(p => {
    if (!p) return false;
    if (p.local === 'ALL') return true;
    
    const pLocal = (p.local || '').trim().toUpperCase().replace(/\s+/g, ' ');
    const uLocal = (currentUserLocal || '').trim().toUpperCase().replace(/\s+/g, ' ');

    // FILTRADO ESTRICTO POR LOCAL / SUCURSAL
    return pLocal && uLocal && pLocal === uLocal;
  });
}


function loginSubmit() {
  const pinInput = document.getElementById('input-pin');
  const pin = pinInput ? pinInput.value : '';
  
  if (!pin) {
    alert('⚠️ Por favor ingrese su Clave PIN de usuario para ingresar.');
    return;
  }

  // Buscar usuario por PIN o por Clave Móvil en la base de datos de usuarios
  const foundUser = usersDB.find(u => 
    String(u.pin).trim() === String(pin).trim() || 
    (u.clave_movil_inventario && String(u.clave_movil_inventario).trim() === String(pin).trim())
  );

  if (foundUser) {
    if (String(foundUser.role || '').toLowerCase() === 'tecnico') {
      alert('⚠️ Usuario Técnico: acceso exclusivo en App Móvil (no habilitado para POS Caja).');
      return;
    }
    currentUserRole = foundUser.role;
    currentUserName = foundUser.name;
    currentUserLocal = foundUser.local_nombre || "SANTIAGO";
    currentUserDireccion = foundUser.local_direccion || systemCloudConfig.empresa_direccion;
    currentUserTelefono = foundUser.local_telefono || systemCloudConfig.empresa_telefono;
    localStorage.setItem('rm_logged_user_pin', pin);
    applyRolePermissions();
    applyCloudBranding();
    syncBranchFolioCounter(currentUserLocal);
    showView('menu-view');
    const rolTitulo = foundUser.role === 'admin' ? '🔐 ADMINISTRADOR (Acceso Total)' : '👤 VENDEDOR / CAJERO (Inventario Protegido)';
    alert(`¡Bienvenido/a al Sistema!\n• Usuario: ${foundUser.name}\n• Local/Tienda: ${currentUserLocal}\n• Nivel de Acceso: ${rolTitulo}`);
  } else {
    alert('❌ Clave PIN incorrecta o usuario no registrado.');
  }
}

function applyRolePermissions() {
  // Actualizar nombre de usuario en la interfaz si existen elementos asignados
  document.querySelectorAll('.current-user-name').forEach(el => el.textContent = currentUserName);

  const createBtn = document.getElementById('inv-btn-create');
  if (createBtn) {
    createBtn.style.display = 'inline-block'; // Siempre visible para poder abrir Crear Producto
  }
}

// --- TECLADO QWERTY TÁCTIL (BÚSQUEDA EN CAJA POS) ---
function posKey(key) {
  const input = document.getElementById('pos-input-text');
  if (!input) return;

  if (key === 'back') {
    input.value = input.value.slice(0, -1);
  } else if (key === 'space') {
    input.value += ' ';
  } else {
    input.value += key;
  }
}

let currentPosMode = 'search';

function togglePosCreateMode() {
  const modeEl = document.getElementById('pos-mode-select');
  currentPosMode = modeEl ? modeEl.value : 'search';
  
  const inputEl = document.getElementById('pos-input-text');
  const btnEl = document.getElementById('pos-main-btn');
  const codeLabelEl = document.getElementById('pos-code-label');
  const codeInputEl = document.getElementById('pos-input-code');
  const box = document.getElementById('pos-search-results-box');
  
  if (box) box.style.display = 'none';

  if (currentPosMode === 'create') {
    if (inputEl) {
      inputEl.placeholder = "Nombre producto (ej: Kilo de palta)...";
      inputEl.style.borderColor = "#10B981";
    }
    if (btnEl) {
      btnEl.textContent = "Crear Producto";
      btnEl.style.background = "#10B981";
    }
    if (codeLabelEl) codeLabelEl.textContent = "Precio de Venta ($) / Código";
    if (codeInputEl) {
      codeInputEl.placeholder = "Precio ($)";
      codeInputEl.value = '';
    }
  } else {
    if (inputEl) {
      inputEl.placeholder = "Escriba el nombre del producto...";
      inputEl.style.borderColor = "#6366F1";
    }
    if (btnEl) {
      btnEl.textContent = "Buscar";
      btnEl.style.background = "";
    }
    if (codeLabelEl) codeLabelEl.textContent = "Código de Producto";
    if (codeInputEl) {
      codeInputEl.placeholder = "XXXXXXX";
      codeInputEl.value = '';
    }
  }
}

let tempCreateProdName = '';

function handlePosCreateSubmit() {
  const input = document.getElementById('pos-input-text');
  const codeInput = document.getElementById('pos-input-code');
  const name = input ? input.value.trim().toUpperCase() : '';
  
  if (!name) {
    alert('⚠️ Escriba el nombre del producto que desea crear (ej: KILO DE PALTA).');
    return;
  }

  let priceVal = codeInput ? parseInt(codeInput.value) : 0;
  if (priceVal > 0) {
    finishPosCreateProd(name, priceVal);
    return;
  }

  tempCreateProdName = name;
  const nameEl = document.getElementById('pos-create-prod-name');
  if (nameEl) nameEl.textContent = `Producto: "${name}"`;
  
  const priceInputEl = document.getElementById('pos-create-price-input');
  if (priceInputEl) priceInputEl.value = '';

  openModal('modal-pos-create-price');
}

function posCreatePriceKey(key) {
  const input = document.getElementById('pos-create-price-input');
  if (!input) return;
  let val = input.value.replace(/\D/g, '');

  if (key === 'clear') {
    val = '';
  } else if (key === 'back') {
    val = val.slice(0, -1);
  } else if (val.length < 8) {
    val += key;
  }

  if (val === '') {
    input.value = '';
  } else {
    input.value = '$' + parseInt(val).toLocaleString('es-CL');
  }
}

function confirmPosCreateProd() {
  const input = document.getElementById('pos-create-price-input');
  const valStr = input ? input.value.replace(/\D/g, '') : '';
  const priceVal = parseInt(valStr);

  if (!priceVal || isNaN(priceVal) || priceVal <= 0) {
    alert('⚠️ Por favor ingrese un precio válido mayor a 0.');
    return;
  }

  closeModal('modal-pos-create-price');
  finishPosCreateProd(tempCreateProdName, priceVal);
}

function finishPosCreateProd(name, priceVal) {
  // Use a unique negative temporary ID — will NEVER be saved to DB or cloud
  const tempId = -(Date.now());
  const newProd = {
    id: tempId,
    code: 'EXPRESS-TEMP',
    group: 'EXPRESS',
    area: 'BOUTIQUE',
    name: name,
    cat: 'EXPRESS',
    price: priceVal,
    stock: 9999,
    min: 0,
    isExpressTemp: true, // 🚩 Flag: temporal, solo para esta venta — NO se guarda en inventario
    local: typeof currentUserLocal !== 'undefined' ? currentUserLocal : 'SANTIAGO',
    user: typeof currentUserName !== 'undefined' ? currentUserName : 'Sheyla'
  };

  // Solo en memoria — NO se guarda en localStorage, NO se sincroniza con la nube
  productsDB.push(newProd);
  quickAdd(newProd.id);
  
  const input = document.getElementById('pos-input-text');
  const codeInput = document.getElementById('pos-input-code');
  if (input) input.value = '';
  if (codeInput) codeInput.value = '';
  updateStockAlertCount();
}

function posSearchSubmit() {
  if (currentPosMode === 'create') {
    handlePosCreateSubmit();
    return;
  }
  renderPosSearchResults();
}

function renderPosSearchResults() {
  const input = document.getElementById('pos-input-text');
  const box = document.getElementById('pos-search-results-box');
  const codeSection = document.getElementById('pos-code-search-section');
  const inputRow = document.getElementById('pos-search-input-row');
  const touchKb = document.getElementById('pos-touch-keyboard-section');
  if (!input || !box) return;

  const query = input.value.trim().toLowerCase();
  if (!query) {
    box.style.display = 'none';
    if (inputRow) inputRow.style.display = 'flex';
    if (touchKb) touchKb.style.display = 'block';
    if (codeSection) codeSection.style.display = 'block';
    return;
  }

  if (inputRow) inputRow.style.display = 'none';
  if (touchKb) touchKb.style.display = 'block';
  if (codeSection) codeSection.style.display = 'none';

  const activeProds = getActiveStoreProducts();
  const words = query.split(/\s+/).filter(w => w.length > 0);
  const matches = activeProds.filter(p => {
    if (words.length === 0) return true;
    const nameLower = p.name.toLowerCase();
    const codeLower = (p.code || '').toLowerCase();
    const idStr = p.id.toString();
    return words.every(word => nameLower.includes(word) || codeLower.includes(word) || idStr.includes(word));
  });

  if (matches.length === 0) {
    box.style.display = 'block';
    box.innerHTML = `
      <div style="color: white; text-align: center; padding: 15px; font-size: 16px;">
        ⚠️ No se encontraron productos coincidentes con "${escHtml(input.value)}"
      </div>
      <div style="display: flex; justify-content: flex-end; margin-top: 10px;">
        <button onclick="closePosSearch()" style="background: #FF3300; color: white; border: none; padding: 6px 16px; border-radius: 6px; font-weight: bold; cursor: pointer;">Cerrar búsqueda</button>
      </div>
    `;
    return;
  }

  box.style.display = 'block';
  let html = `<div style="display: flex; flex-direction: column; gap: 8px; max-height: 230px; overflow-y: auto; padding-right: 5px;">`;

  matches.forEach(prod => {
    const cleanCode = prod.code ? prod.code.replace('ENV:. SYS::', '').trim() : '';
    const imgHtml = prod.img 
      ? `<div data-img-name="${escHtml(prod.name)}" data-img-src="${escHtml(prod.img)}" onclick="event.stopPropagation(); openProductImageModal(this.dataset.imgName, this.dataset.imgSrc)" style="width: 42px; height: 42px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.2); background: white; overflow: hidden; cursor: pointer; flex-shrink: 0; display: flex; align-items: center; justify-content: center;" title="Clic para ver foto real">
           <img src="${escHtml(prod.img)}" style="width: 100%; height: 100%; object-fit: cover;" />
         </div>`
      : `<div style="width: 42px; height: 42px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.1); background: rgba(255,255,255,0.05); display: flex; align-items: center; justify-content: center; flex-shrink: 0;" title="Sin foto disponible">
           <i class="fa-solid fa-image" style="font-size: 18px; color: rgba(255,255,255,0.2);"></i>
         </div>`;
    html += `
      <div style="background: rgba(30, 27, 75, 0.85); border: 1px solid rgba(255, 255, 255, 0.2); border-radius: 12px; padding: 10px 14px; display: flex; align-items: center; justify-content: space-between; gap: 12px;">
        ${imgHtml}
        
        <div style="background: white; color: #1E1B4B; padding: 4px 10px; border-radius: 6px; font-weight: bold; font-size: 12px; white-space: nowrap; box-shadow: 0 2px 4px rgba(0,0,0,0.2);">
          STOCK: ${prod.stock !== undefined ? prod.stock : 5}
        </div>
        
        <div style="flex: 1; min-width: 0; text-align: left;">
          <div style="color: white; font-weight: bold; font-size: 14px; text-transform: uppercase; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${escHtml(prod.name)}</div>
          <div style="color: #CBD5E1; font-size: 11px; margin-top: 2px;">C.S. ${217000 + prod.id} / C.E.: ${escHtml(cleanCode)}</div>
        </div>

        <div style="text-align: right; white-space: nowrap; padding: 0 8px;">
          <div style="color: #CBD5E1; font-size: 11px;">Desde 1 unidad:</div>
          <div style="color: white; font-weight: bold; font-size: 15px;">$${prod.price.toLocaleString('es-CL')}</div>
        </div>

        <div style="color: #CBD5E1; font-size: 13px; font-weight: 500; white-space: nowrap;">N/A</div>
        <div style="color: #CBD5E1; font-size: 13px; font-weight: 500; white-space: nowrap;">N / A</div>

        <button onclick="quickAdd(${prod.id}); closePosSearch();" style="background: white; color: #1E1B4B; border: none; padding: 8px 18px; border-radius: 8px; font-weight: bold; font-size: 14px; cursor: pointer; box-shadow: 0 2px 6px rgba(0,0,0,0.3); transition: transform 0.1s; white-space: nowrap;">
          Agregar
        </button>
      </div>
    `;
  });

  html += `</div>`;
  html += `
    <div style="display: flex; justify-content: flex-end; margin-top: 10px; padding-top: 8px; border-top: 1px solid rgba(255,255,255,0.15);">
      <button onclick="closePosSearch()" style="background: #FF3300; color: white; border: none; padding: 8px 18px; border-radius: 8px; font-weight: bold; font-size: 14px; cursor: pointer; box-shadow: 0 4px 10px rgba(255,51,0,0.4);">Cerrar búsqueda</button>
    </div>
  `;

  box.innerHTML = html;
}

function closePosSearch() {
  const box = document.getElementById('pos-search-results-box');
  const input = document.getElementById('pos-input-text');
  const inputRow = document.getElementById('pos-search-input-row');
  const touchKb = document.getElementById('pos-touch-keyboard-section');
  const codeSection = document.getElementById('pos-code-search-section');
  if (box) box.style.display = 'none';
  if (inputRow) inputRow.style.display = 'flex';
  if (touchKb) touchKb.style.display = 'block';
  if (input) input.value = '';
  if (codeSection) codeSection.style.display = 'block';
}

// --- TECLADO NUMÉRICO TÁCTIL (CÓDIGO DE PRODUCTO EN CAJA POS) ---
function codeKey(key) {
  const input = document.getElementById('pos-input-code');
  if (!input) return;

  if (key === 'back') {
    input.value = input.value.slice(0, -1);
  } else if (input.value.length < 10) {
    input.value += key;
  }
}

function codeSubmit() {
  if (currentPosMode === 'create') {
    handlePosCreateSubmit();
    return;
  }
  const input = document.getElementById('pos-input-code');
  if (!input) return;
  
  const code = input.value.trim();
  if (!code) return;

  const idNum = parseInt(code);
  const activeProds = getActiveStoreProducts();
  const cleanCode = code.toLowerCase();
  const digitsCode = code.replace(/\D/g, '');

  // Buscar estrictamente en los productos del local activo (por ID, código, código de barras o nombre)
  let match = activeProds.find(p => {
    if (!p) return false;
    const pCode = (p.code || '').trim().toLowerCase();
    const pCodeDigits = (p.code || '').replace(/\D/g, '');
    const pBar = (p.barcode || '').trim().toLowerCase();
    const pBarDigits = (p.barcode || '').replace(/\D/g, '');
    const pName = (p.name || '').toLowerCase();

    if (p.id === idNum) return true;
    if (pCode && (pCode === cleanCode || pCodeDigits === digitsCode)) return true;
    if (pBar && (pBar === cleanCode || pBarDigits === digitsCode)) return true;
    if (pName.includes(cleanCode)) return true;
    return false;
  });
  
  if (match) {
    quickAdd(match.id);
    input.value = '';
    showCustomToast(`✅ ${match.name} agregado a la venta.`);
  } else {
    alert(`⚠️ No se encontró ningún producto con el código "${code}" en su sucursal actual (${currentUserLocal || 'SANTIAGO'}).`);
    input.value = '';
  }
}

// --- AGREGAR Y RENDERIZAR TICKET (CARRITO) ---
function quickAdd(prodId) {
  const product = productsDB.find(p => p.id === prodId);
  if (!product) return;

  const existing = ticketCart.find(item => item.id === prodId);
  if (existing) {
    existing.qty += 1;
  } else {
    ticketCart.push({ ...product, qty: 1 });
  }

  renderTicket();
}

function removeItem(prodId) {
  ticketCart = ticketCart.filter(item => item.id !== prodId);
  renderTicket();
}

function clearTicket() {
  ticketCart = [];
  renderTicket();
}

function renderTicket() {
  const emptyMsg = document.getElementById('empty-ticket-msg');
  const activeArea = document.getElementById('active-ticket-area');
  const footerArea = document.getElementById('ticket-footer-area');
  const tbody = document.getElementById('ticket-items-body');
  const titleTotal = document.getElementById('pos-title-total');
  const cartCountEl = document.getElementById('pos-header-cart-count');

  if (!emptyMsg || !activeArea || !footerArea || !tbody || !titleTotal) return;

  localStorage.setItem('rm_active_cart', JSON.stringify(ticketCart));

  const totalQty = ticketCart.reduce((acc, item) => acc + item.qty, 0);
  if (cartCountEl) cartCountEl.textContent = totalQty;

  if (ticketCart.length === 0) {
    emptyMsg.style.display = 'block';
    activeArea.style.display = 'none';
    footerArea.style.display = 'none';
    titleTotal.textContent = 'Vender $0.-';
    if (typeof updateCustomerDisplay === 'function') {
      updateCustomerDisplay(0);
    }
    return;
  }

  emptyMsg.style.display = 'none';
  activeArea.style.display = 'block';
  footerArea.style.display = 'block';

  tbody.innerHTML = '';
  let subtotal = 0;

  const clientType = document.getElementById('pos-sale-client-type') ? document.getElementById('pos-sale-client-type').value : 'general';

  ticketCart.forEach(item => {
    let unitPrice = item.price; // precio base público general
    
    if (clientType === 'tienda') {
      if (item.qty >= 5) {
        unitPrice = (item.precio_tienda_mayorista !== undefined && item.precio_tienda_mayorista > 0) ? item.precio_tienda_mayorista : item.price;
      } else {
        unitPrice = (item.precio_tienda !== undefined && item.precio_tienda > 0) ? item.precio_tienda : item.price;
      }
    }
    
    // Si se modificó manualmente el precio en la venta
    if (item.overridePrice !== undefined) {
      unitPrice = item.overridePrice;
    }
    
    item.price_venta = unitPrice; // Guardamos el precio calculado en esta fila

    const itemTotal = Math.round(item.price_venta * item.qty);
    subtotal += itemTotal;

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td style="font-weight: bold; color: #002C53;">${escHtml(item.name)}</td>
      <td style="text-align: center;">
        <span onclick="editCartItemQty(${item.id})" style="background: #E2E8F0; padding: 4px 10px; border-radius: 6px; font-weight: bold; cursor: pointer; border: 1px solid #94A3B8; color: #002C53; display: inline-block; box-shadow: 0 1px 3px rgba(0,0,0,0.1);" title="Clic para modificar cantidad">${item.qty}</span>
      </td>
      <td onclick="editCartItemPrice(${item.id})" style="text-align: right; font-weight: bold; cursor: pointer; color: #002C53; text-decoration: underline; text-decoration-style: dotted;" title="Clic para modificar precio total">$${itemTotal.toLocaleString('es-CL')}</td>
      <td style="text-align: right;">
        <button onclick="removeItem(${item.id})" style="background: #EF4444; color: white; border: none; width: 25px; height: 25px; border-radius: 4px; cursor: pointer; font-weight: bold;">×</button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  const total = subtotal; // El precio de venta ya incluye el IVA del 19% en Chile
  const netSubtotal = Math.round(total / 1.19);
  const tax = total - netSubtotal;

  document.getElementById('txt-subtotal').textContent = `$${netSubtotal.toLocaleString('es-CL')}`;
  document.getElementById('txt-tax').textContent = `$${tax.toLocaleString('es-CL')}`;
  document.getElementById('txt-total').textContent = `$${total.toLocaleString('es-CL')}`;

  titleTotal.textContent = `Vender $${total.toLocaleString('es-CL')}.-`;

  if (typeof updateCustomerDisplay === 'function') {
    updateCustomerDisplay(total);
  }
}

function recalculateTicketPrices() {
  renderTicket();
}

let currentPosEditMode = '';
let currentPosEditProdId = null;
let currentPosEditMaxStock = 999;
let isFirstTouchInModal = false;

function editCartItemQty(prodId) {
  const cartItem = ticketCart.find(item => item.id === prodId);
  if (!cartItem) return;
  
  const prodInDB = productsDB.find(p => p.id === prodId);
  currentPosEditMaxStock = prodInDB ? (prodInDB.stock !== undefined ? prodInDB.stock : 999) : 999;
  currentPosEditMode = 'qty';
  currentPosEditProdId = prodId;
  isFirstTouchInModal = true;

  document.getElementById('pos-edit-title').textContent = '📦 MODIFICAR CANTIDAD';
  document.getElementById('pos-edit-subtitle').textContent = cartItem.name;
  document.getElementById('pos-edit-info').textContent = `Stock disponible en inventario: ${currentPosEditMaxStock}`;
  
  const input = document.getElementById('pos-edit-input');
  if (input) {
    input.value = cartItem.qty.toString();
  }

  openModal('modal-pos-edit');
}

function editCartItemPrice(prodId) {
  const cartItem = ticketCart.find(item => item.id === prodId);
  if (!cartItem) return;

  currentPosEditMode = 'price';
  currentPosEditProdId = prodId;
  isFirstTouchInModal = true;

  const currentTotal = Math.round(cartItem.price * cartItem.qty);

  document.getElementById('pos-edit-title').textContent = '💲 MODIFICAR PRECIO TOTAL';
  document.getElementById('pos-edit-subtitle').textContent = `${cartItem.name} (Cant: ${cartItem.qty})`;
  document.getElementById('pos-edit-info').textContent = `Precio Total Actual: $${currentTotal.toLocaleString('es-CL')} (Unitario: $${Math.round(cartItem.price).toLocaleString('es-CL')})`;
  
  const input = document.getElementById('pos-edit-input');
  if (input) {
    input.value = currentTotal.toString();
  }

  openModal('modal-pos-edit');
}

function posEditKey(key) {
  const input = document.getElementById('pos-edit-input');
  if (!input) return;

  if (key === 'clear') {
    input.value = '';
    isFirstTouchInModal = false;
  } else if (key === 'back') {
    input.value = input.value.slice(0, -1);
    isFirstTouchInModal = false;
  } else {
    if (isFirstTouchInModal) {
      input.value = key;
      isFirstTouchInModal = false;
    } else {
      if (input.value === '0') input.value = '';
      if (input.value.length < 8) {
        input.value += key;
      }
    }
  }
}

function submitPosEdit() {
  const input = document.getElementById('pos-edit-input');
  if (!input) return;

  const val = parseInt(input.value.trim(), 10);
  if (isNaN(val) || val < 0) {
    alert('⚠️ Por favor ingrese un valor válido mayor o igual a 0.');
    return;
  }

  const cartItem = ticketCart.find(item => item.id === currentPosEditProdId);
  if (!cartItem) {
    closeModal('modal-pos-edit');
    return;
  }

  if (currentPosEditMode === 'qty') {
    if (val <= 0) {
      alert('⚠️ La cantidad debe ser mayor a 0.');
      return;
    }
    if (val > currentPosEditMaxStock) {
      alert(`⚠️ No hay suficiente stock en inventario. Stock disponible: ${currentPosEditMaxStock}`);
      return;
    }
    cartItem.qty = val;
  } else if (currentPosEditMode === 'price') {
    cartItem.price = val / (cartItem.qty || 1);
    cartItem.overridePrice = cartItem.price;
  }

  closeModal('modal-pos-edit');
  renderTicket();
}

// --- COBRAR Y EMITIR TICKET (FLUJO PASO A PASO REVOLUTION MÓVIL) ---
let currentSalePayMethod = '';
let currentSaleCash = 0;
let currentSaleVuelto = 0;
let currentSaleTotal = 0;
let currentSaleOrderFolio = '';

function startCheckoutFlow() {
  if (ticketCart.length === 0) {
    alert('⚠️ El carrito está vacío. Agregue productos para vender.');
    return;
  }

  currentSaleTotal = ticketCart.reduce((acc, item) => acc + Math.round((item.price_venta !== undefined ? item.price_venta : item.price) * item.qty), 0);
  currentSaleOrderFolio = `1108${currentFolioNumber}`;

  const titleEl = document.getElementById('pay-method-order-title');
  if (titleEl) titleEl.textContent = `Orden de Venta N° ${currentSaleOrderFolio}`;

  openModal('modal-pos-pay-method');
}

function selectPayMethod(method) {
  currentSalePayMethod = method;
  closeModal('modal-pos-pay-method');

  if (method === 'EFECTIVO') {
    // Abrir automáticamente el cajón de dinero al seleccionar pago en efectivo
    kickCashDrawer();

    const input = document.getElementById('cash-received-input');
    if (input) input.value = '';
    openModal('modal-pos-cash-input');
  } else {
    // Tarjeta, transferencia o cheque no requieren calcular vuelto
    currentSaleCash = currentSaleTotal;
    currentSaleVuelto = 0;
    showDocTypeModal();
  }
}

function cashInputKey(key) {
  const input = document.getElementById('cash-received-input');
  if (!input) return;

  if (key === 'back') {
    input.value = input.value.slice(0, -1);
  } else {
    if (input.value === '0') input.value = '';
    if (input.value.length < 9) {
      input.value += key;
    }
  }
}

function payExactCash() {
  currentSaleCash = currentSaleTotal;
  currentSaleVuelto = 0;
  closeModal('modal-pos-cash-input');
  showDocTypeModal();
}

function submitCashReceived() {
  const input = document.getElementById('cash-received-input');
  if (!input) return;

  let val = parseInt(input.value.trim(), 10) || 0;
  if (val === 0) {
    val = currentSaleTotal;
  } else if (val < currentSaleTotal) {
    alert(`⚠️ El efectivo recibido ($${val.toLocaleString('es-CL')}) es menor al total de la venta ($${currentSaleTotal.toLocaleString('es-CL')}).`);
    return;
  }

  currentSaleCash = val;
  currentSaleVuelto = val - currentSaleTotal;
  closeModal('modal-pos-cash-input');
  showDocTypeModal();
}

function showDocTypeModal() {
  const titleEl = document.getElementById('doc-type-order-title');
  const totalEl = document.getElementById('doc-type-order-total');
  const subEl = document.getElementById('doc-type-subtitle');
  const vueltoValEl = document.getElementById('doc-type-vuelto-val');

  if (titleEl) titleEl.textContent = `Orden de Venta N° ${currentSaleOrderFolio}`;
  if (totalEl) totalEl.textContent = `$${currentSaleTotal.toLocaleString('es-CL')}.-`;

  if (currentSalePayMethod === 'EFECTIVO') {
    if (subEl) subEl.textContent = 'El vuelto que debe entregar es de';
    if (vueltoValEl) vueltoValEl.textContent = `$${currentSaleVuelto.toLocaleString('es-CL')}.-`;
  } else {
    if (subEl) subEl.textContent = `Pago con ${currentSalePayMethod} confirmado`;
    if (vueltoValEl) vueltoValEl.textContent = `$0.- (Sin vuelto)`;
  }

  openModal('modal-pos-doc-type');
}

let isFinishingSale = false;

function finishSale(docType) {
  if (isFinishingSale || !Array.isArray(ticketCart) || ticketCart.length === 0) return;
  isFinishingSale = true;
  try {
  closeModal('modal-pos-doc-type');

  let subtotal = 0;
  let itemsSummary = '';

  ticketCart.forEach(item => {
    const unitPrice = item.price_venta !== undefined ? item.price_venta : item.price;
    const itemTotal = Math.round(unitPrice * item.qty);
    subtotal += itemTotal;
    itemsSummary += `<div style="display: flex; justify-content: space-between; margin-bottom: 6px; align-items: flex-start;">
      <div style="padding-right: 10px; flex: 1;">(${item.qty})  ${escHtml((item.name || '').toUpperCase())}</div>
      <div style="white-space: nowrap;">$${itemTotal.toLocaleString('es-CL')}</div>
    </div>`;
    
    // Descontar stock en inventario
    const prodInDb = productsDB.find(p => p.id === item.id);
    if (prodInDb && prodInDb.stock !== undefined) {
      prodInDb.stock = Math.max(0, prodInDb.stock - item.qty);
    }
  });

  // Eliminar productos temporales del POS Express de la memoria ANTES de guardar
  productsDB = productsDB.filter(p => !p.isExpressTemp);
  localStorage.setItem('rm_products_db', JSON.stringify(productsDB));

  const total = subtotal; // Precio de venta ya incluye IVA en Chile
  const netSubtotal = Math.round(total / 1.19);
  const tax = total - netSubtotal;

  const now = new Date();
  const dateStr = `${String(now.getDate()).padStart(2, '0')}-${String(now.getMonth()+1).padStart(2, '0')}-${now.getFullYear()} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
  
  const branchSuffix = getBranchSuffix(currentUserLocal);
  const genFolio = `RM-${currentFolioNumber++}-${branchSuffix}`;
  
  salesHistory.unshift({
    folio: genFolio,
    date: dateStr,
    user: currentUserName || "Sheyla",
    doc: docType === 'NO IMPRIMIR' ? 'NOTA DE VENTA' : docType,
    total: total,
    status: "EMITIDO",
    pay: currentSalePayMethod || 'EFECTIVO',
    items: ticketCart.map(it => ({ ...it, price: it.price_venta !== undefined ? it.price_venta : it.price }))
  });
  syncCloudSale(salesHistory[0]);
  localStorage.setItem('rm_sales_history', JSON.stringify(salesHistory));

  renderHistory();
  updateControlTotals();
  if (typeof renderCartola === 'function') renderCartola();

  if (docType !== 'NO IMPRIMIR') {
    const folioEl = document.getElementById('receipt-order-folio');
    const dateEl = document.getElementById('receipt-date-time');
    const listEl = document.getElementById('receipt-items-list');
    const netoEl = document.getElementById('receipt-neto-val');
    const ivaEl = document.getElementById('receipt-iva-val');
    const payEl = document.getElementById('receipt-pay-method');
    const totalEl = document.getElementById('receipt-total-val');
    
    if (folioEl) folioEl.textContent = `N° ${genFolio.replace('RM-', '')}`;
    if (dateEl) dateEl.textContent = `FECHA EMISIÓN: ${dateStr}`;
    if (listEl) listEl.innerHTML = itemsSummary;
    if (netoEl) netoEl.textContent = `MONTO NETO: $${netSubtotal.toLocaleString('es-CL')}`;
    if (ivaEl) ivaEl.textContent = `MONTO IVA: $${tax.toLocaleString('es-CL')}`;
    if (payEl) payEl.textContent = `MÉTODO DE PAGO: ${currentSalePayMethod || 'EFECTIVO'}`;
    if (totalEl) totalEl.textContent = `$${total.toLocaleString('es-CL')}`;

    applyCloudBranding();
    openModal('modal-receipt');
  }
  
  // Limpiar carrito y eliminar productos Express temporales de esta venta
  ticketCart = [];
  renderTicket();
  updateStockAlertCount();
  if (typeof maybeApplyPendingPosUpdate === 'function') maybeApplyPendingPosUpdate();
  } finally {
    setTimeout(() => { isFinishingSale = false; }, 1200);
  }
}

// Mantener compatibilidad si se llama checkout
function checkout() {
  startCheckoutFlow();
}

// --- INVENTARIO (CLON EXACTO PUNTOMAX) ---
let currentInvPage = 1;
const INV_ITEMS_PER_PAGE = 6;

// --- EXPORTAR INVENTARIO A EXCEL (CSV) ---
function exportInventoryToCSV() {
  const prods = getActiveStoreProducts() || [];
  if (prods.length === 0) {
    alert('ℹ️ Tu inventario actual está limpio (0 productos). Se descargará la planilla Excel con los encabezados para que la tengas de plantilla o respaldo.');
  }
  
  let csvContent = '\uFEFF'; // BOM UTF-8 para Excel en español (acentos, ñ)
  csvContent += 'ID;Código;Grupo;Área;Nombre Producto;Valor ($);Mayorista 1 ($);Mayorista 2 ($);Mayorista 3 ($);Stock;Stock Mínimo;Local / Tienda;Cajera / Creador\n';
  
  prods.forEach(p => {
    const id = String(p.id || '');
    const code = String(p.code || p.codigo || '').replace(/;/g, ' ');
    const group = String(p.group || p.categoria || 'ACCESORIOS').replace(/;/g, ' ');
    const area = String(p.area || 'BOUTIQUE').replace(/;/g, ' ');
    const name = String(p.name || p.nombre || '').replace(/;/g, ' ');
    const price = Number(p.price || p.precio || 0);
    const stock = p.stock !== undefined ? Number(p.stock) : 0;
    const min = p.min !== undefined ? Number(p.min) : 5;
    const local = String(p.local || p.local_nombre || currentUserLocal || 'SANTIAGO').replace(/;/g, ' ');
    const user = String(p.user || p.cajera || currentUserName || 'Sheyla').replace(/;/g, ' ');
    
    csvContent += `${id};${code};${group};${area};${name};${price};N/A;N/A;N/A;${stock};${min};${local};${user}\n`;
  });
  
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `Inventario_${String(currentUserLocal || 'POS').replace(/[^a-zA-Z0-9_-]/g, '_')}_${new Date().toISOString().slice(0,10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function updateStockAlertCount() {
  const activeProds = getActiveStoreProducts();
  const lowStockCount = activeProds.filter(p => (p.stock !== undefined ? p.stock : 0) <= ((p.min !== undefined && p.min !== null) ? p.min : 2)).length;
  const badgeEl = document.getElementById('menu-stock-alert-count');
  if (badgeEl) badgeEl.textContent = lowStockCount;
}

function showNormalInventory() {
  localStorage.setItem('rm_inv_filter_state', 'nombre');
  showView('inventory-view');
  const filterTypeEl = document.getElementById('inv-filter-type');
  if (filterTypeEl) filterTypeEl.value = 'nombre';
  const inputEl = document.getElementById('inv-search-input');
  if (inputEl) inputEl.value = '';
  currentInvPage = 1;
  renderInventory();
}

function showStockAlerts() {
  localStorage.setItem('rm_inv_filter_state', 'alerta');
  showView('inventory-view');
  const filterTypeEl = document.getElementById('inv-filter-type');
  if (filterTypeEl) filterTypeEl.value = 'alerta';
  const inputEl = document.getElementById('inv-search-input');
  if (inputEl) inputEl.value = '';
  currentInvPage = 1;
  renderInventory();
}

function renderInventory(filterQuery = '') {
  const tbody = document.getElementById('inventory-table-body');
  if (!tbody) return;

  tbody.innerHTML = '';
  
  const query = filterQuery.trim().toLowerCase();
  const filterTypeEl = document.getElementById('inv-filter-type');
  const filterType = filterTypeEl ? filterTypeEl.value : 'nombre';

  const activeProds = getActiveStoreProducts();
  const filtered = activeProds.filter(prod => {
    if (filterType === 'alerta') {
      const st = prod.stock !== undefined ? prod.stock : 0;
      const minVal = (prod.min !== undefined && prod.min !== null) ? prod.min : 2;
      if (st > minVal) return false;
    }
    if (!query) return true;
    if (filterType === 'area') {
      return (prod.area || 'nuevo').toLowerCase().includes(query);
    } else if (filterType === 'grupo') {
      return (prod.group || 'na').toLowerCase().includes(query);
    } else if (filterType === 'envase') {
      return (prod.code || '').toLowerCase().includes(query) || (prod.code || '').toLowerCase().includes('env');
    } else if (filterType === 'sys') {
      return (prod.code || '').toLowerCase().includes(query) || (prod.code || '').toLowerCase().includes('sys') || prod.id.toString().includes(query);
    } else {
      const words = query.split(/\s+/).filter(w => w.length > 0);
      if (words.length === 0) return true;
      const nameLower = prod.name.toLowerCase();
      const codeLower = (prod.code || '').toLowerCase();
      return words.every(word => nameLower.includes(word) || codeLower.includes(word));
    }
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / INV_ITEMS_PER_PAGE));
  if (currentInvPage > totalPages) currentInvPage = totalPages;
  if (currentInvPage < 1) currentInvPage = 1;

  const pageInfoEl = document.getElementById('inv-page-info');
  if (pageInfoEl) {
    pageInfoEl.textContent = `Página ${currentInvPage} de ${totalPages}`;
  }

  const titleCountEl = document.getElementById('inv-title-count');
  if (titleCountEl) {
    titleCountEl.textContent = filterType === 'alerta' ? `Alerta de Stock (≤ 2 unid.) (${filtered.length})` : `Inventario de Productos (${activeProds.length})`;
  }

  const paginated = filtered.slice((currentInvPage - 1) * INV_ITEMS_PER_PAGE, currentInvPage * INV_ITEMS_PER_PAGE);

  paginated.forEach(prod => {
    const st = prod.stock !== undefined ? prod.stock : 0;
    const minVal = (prod.min !== undefined && prod.min !== null) ? prod.min : 2;
    const stockDisplay = st <= minVal ? `<span style="background: #EF4444; color: white; padding: 4px 10px; border-radius: 6px; font-weight: bold; display: inline-block;">🚨 ${st}</span>` : st;

    const tr = document.createElement('tr');
    tr.style.cssText = "border-bottom: 2px solid #CBD5E1; height: 85px; font-size: 20px; transition: background 0.2s;";
    tr.innerHTML = `
      <td style="text-align: center; padding: 16px 4px;"><i class="fa-solid fa-bottle-water" style="color: #FF6600; font-size: 28px;"></i></td>
      <td style="font-weight: 800; color: #1E1B4B; padding: 16px 8px; font-size: 20px;">${escHtml(prod.code || 'ENV:. SYS::' + (210000 + prod.id))}</td>
      <td style="text-align: center; padding: 16px 4px;"><button data-prod-name="${escHtml(prod.name || '')}" style="background: #E2E8F0; border: none; border-radius: 8px; padding: 10px 14px; cursor: pointer; box-shadow: 0 2px 4px rgba(0,0,0,0.2);" onclick="alert('Imprimiendo código de barras para: ' + this.dataset.prodName)"><i class="fa-solid fa-print" style="color: #1E1B4B; font-size: 22px;"></i></button></td>
      <td style="padding: 16px 8px; color: #334155; font-size: 19px; font-weight: 600;">${escHtml((prod.group || 'NA').toUpperCase())}</td>
      <td style="padding: 16px 8px; color: #334155; font-size: 19px; font-weight: 600;">${escHtml((prod.area || 'NUEVO').toUpperCase())}</td>
      <td style="font-weight: 900; color: #002C53; padding: 16px 8px; font-size: 22px; letter-spacing: 0.5px;">${escHtml((prod.name || '').toUpperCase())}</td>
      <td style="font-weight: 900; padding: 16px 8px; color: #1E1B4B; font-size: 22px;">$${prod.price.toLocaleString('es-CL')}</td>
      <td style="color: #64748B; padding: 16px 8px; font-size: 18px;">N/A</td>
      <td style="color: #64748B; padding: 16px 8px; font-size: 18px;">N/A</td>
      <td style="color: #64748B; padding: 16px 8px; font-size: 18px;">N/A</td>
      <td style="text-align: center; font-weight: 900; font-size: 24px; color: #1E1B4B; padding: 16px 8px;">${stockDisplay}</td>
      <td style="text-align: center; padding: 16px 8px; color: #334155; font-size: 20px; font-weight: bold;">${minVal}</td>
      <td style="text-align: center; padding: 16px 8px;">
        <button style="background: #1E1B4B; color: white; border: none; padding: 10px 24px; border-radius: 10px; font-weight: 900; font-size: 18px; cursor: pointer; box-shadow: 0 3px 6px rgba(0,0,0,0.3);" onclick="openFichaView(${prod.id})">Ficha</button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  updateStockAlertCount();

  const pagNumContainer = document.getElementById('inv-pagination-numbers');
  if (pagNumContainer) {
    pagNumContainer.innerHTML = '';
    for (let p = 1; p <= totalPages; p++) {
      const span = document.createElement('span');
      span.textContent = p;
      if (p === currentInvPage) {
        span.style.cssText = "background: #FF6600; color: white; padding: 4px 10px; border-radius: 4px; font-weight: bold; box-shadow: 0 2px 4px rgba(0,0,0,0.2); cursor: pointer;";
      } else {
        span.style.cssText = "background: white; border: 1px solid #CBD5E1; padding: 4px 10px; border-radius: 4px; color: #1E1B4B; font-weight: bold; cursor: pointer; transition: background 0.2s;";
      }
      span.onclick = () => changeInvPage(p);
      pagNumContainer.appendChild(span);
    }
  }
}

function changeInvPage(action) {
  const input = document.getElementById('inv-search-input');
  const query = input ? input.value.trim().toLowerCase() : '';
  const filterTypeEl = document.getElementById('inv-filter-type');
  const filterType = filterTypeEl ? filterTypeEl.value : 'nombre';

  const activeProds = getActiveStoreProducts();
  const filtered = activeProds.filter(prod => {
    if (filterType === 'alerta') {
      const st = prod.stock !== undefined ? prod.stock : 0;
      const minVal = (prod.min !== undefined && prod.min !== null) ? prod.min : 2;
      if (st > minVal) return false;
    }
    if (!query) return true;
    if (filterType === 'area') return (prod.area || 'nuevo').toLowerCase().includes(query);
    if (filterType === 'grupo') return (prod.group || 'na').toLowerCase().includes(query);
    if (filterType === 'envase') return (prod.code || '').toLowerCase().includes(query) || (prod.code || '').toLowerCase().includes('env');
    if (filterType === 'sys') return (prod.code || '').toLowerCase().includes(query) || (prod.code || '').toLowerCase().includes('sys') || prod.id.toString().includes(query);
    return prod.name.toLowerCase().includes(query) || (prod.code && prod.code.toLowerCase().includes(query));
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / INV_ITEMS_PER_PAGE));

  if (action === 'first') currentInvPage = 1;
  else if (action === 'prev') { if (currentInvPage > 1) currentInvPage--; }
  else if (action === 'next') { if (currentInvPage < totalPages) currentInvPage++; }
  else if (action === 'last') currentInvPage = totalPages;
  else if (typeof action === 'number') currentInvPage = action;

  renderInventory(query);
}

function toggleInvKeyboard(mode) {
  const abc = document.getElementById('inv-keyboard-abc');
  const num = document.getElementById('inv-keyboard-123');
  if (!abc || !num) return;

  if (mode === '123') {
    abc.style.display = 'none';
    num.style.display = 'grid';
  } else {
    num.style.display = 'none';
    abc.style.display = 'grid';
  }
}

function invKey(key) {
  const input = document.getElementById('inv-search-input');
  if (!input) return;

  if (key === 'back') {
    input.value = input.value.slice(0, -1);
  } else if (key === 'space') {
    input.value += ' ';
  } else if (key === '123') {
    toggleInvKeyboard('123');
    return;
  } else if (key === 'abc') {
    toggleInvKeyboard('abc');
    return;
  } else {
    input.value += key;
  }
  
  filterInventory();
}

function filterInventory() {
  const filterTypeEl = document.getElementById('inv-filter-type');
  if (filterTypeEl) {
    localStorage.setItem('rm_inv_filter_state', filterTypeEl.value);
  }
  const input = document.getElementById('inv-search-input');
  if (!input) return;
  renderInventory(input.value);
}

async function addNewProduct() {
  const name = document.getElementById('new-prod-name').value.trim().toUpperCase();
  const cat = document.getElementById('new-prod-cat').value.toUpperCase();
  const price = parseInt(document.getElementById('new-prod-price').value);

  if (!name || !price || isNaN(price)) {
    alert('Por favor ingrese un nombre y precio válido para el producto.');
    return;
  }

  // Evitar creación de duplicados en la sucursal activa
  const normName = name.replace(/\s+/g, ' ').trim().toUpperCase();
  const existingDup = getActiveStoreProducts().find(p => (p.name || '').replace(/\s+/g, ' ').trim().toUpperCase() === normName);
  if (existingDup) {
    alert(`⚠️ El producto "${name}" ya existe en tu sucursal actual (Stock: ${existingDup.stock ?? 0}). Se abrirá su ficha para editarlo.`);
    closeModal('modal-add-prod');
    openFichaView(existingDup.id);
    return;
  }

  const newId = productsDB.length > 0 ? Math.max(...productsDB.map(p => p.id)) + 1 : 1;
  const newCode = "ENV:. SYS::" + (213000 + newId);
  const newProdObj = {
    id: newId,
    code: newCode,
    group: "NA",
    area: "NUEVO",
    name,
    cat,
    price,
    stock: 1,
    min: 2,
    local: typeof currentUserLocal !== 'undefined' ? currentUserLocal : "SANTIAGO",
    user: typeof currentUserName !== 'undefined' ? currentUserName : "Sheyla"
  };

  productsDB.push(newProdObj);
  localStorage.setItem('rm_products_db', JSON.stringify(productsDB));
  
  // Esperar a que Supabase asigne el ID
  await syncCloudProduct(newProdObj, true);
  registrarAuditoria(newProdObj.id, newProdObj.name, "CREAR", `Producto creado con stock inicial: ${newProdObj.stock} y precio: ${newProdObj.price.toLocaleString('es-CL')}`);

  closeModal('modal-add-prod');

  document.getElementById('new-prod-name').value = '';
  document.getElementById('new-prod-price').value = '';

  window._isCreatingNewProd = true;
  window._newDraftProdId = newProdObj.id;
  openFichaView(newProdObj.id);
}

// --- FICHA DEL PRODUCTO ---
let currentFichaProdId = null;

let fichaOriginView = 'inventory-view';

function backFromFicha() {
  if (window._isCreatingNewProd && window._newDraftProdId === currentFichaProdId) {
    openModal('modal-confirm-discard-draft');
    return;
  }

  if (fichaOriginView === 'inventory-view') {
    showNormalInventory();
  } else {
    showView(fichaOriginView);
  }
}

async function confirmDiscardDraftProduct() {
  closeModal('modal-confirm-discard-draft');
  const draftId = window._newDraftProdId;
  window._isCreatingNewProd = false;
  window._newDraftProdId = null;

  if (draftId) {
    productsDB = productsDB.filter(p => p.id !== draftId);
    localStorage.setItem('rm_products_db', JSON.stringify(productsDB));
    try {
      await supabaseClient.from('productos').delete().eq('id', draftId);
      console.log("🗑️ Borrador de producto eliminado de Supabase.");
    } catch (err) {
      console.error("Error al eliminar borrador:", err);
    }
  }

  showCustomToast('🗑️ Nuevo producto descartado.');
  if (fichaOriginView === 'inventory-view') {
    showNormalInventory();
  } else {
    showView(fichaOriginView);
  }
}

function openFichaView(prodId) {
  const prod = productsDB.find(p => p.id === prodId);
  if (!prod) return;

  if (window._newDraftProdId !== prodId) {
    window._isCreatingNewProd = false;
    window._newDraftProdId = null;
  }

  // Remember where we came from so back button returns to correct view
  const activeSection = document.querySelector('.view-container.active');
  if (activeSection) fichaOriginView = activeSection.id;
  else fichaOriginView = 'inventory-view';

  currentFichaProdId = prodId;

  document.getElementById('ficha-prod-name').value = prod.name || '';
  document.getElementById('ficha-prod-stock').value = prod.stock !== undefined ? prod.stock : 0;
  document.getElementById('ficha-prod-min').value = (prod.min !== undefined && prod.min !== null) ? prod.min : 2;
  
  // En Código Automático se muestra el número limpio (sin ENV:. SYS::) igual que en la foto oficial
  let cleanCode = prod.code ? prod.code.replace('ENV:. SYS::', '').trim() : (236000 + prod.id);
  document.getElementById('ficha-prod-code').value = cleanCode;
  
  // En Código de Barras (Envase) se muestra el barcode del producto
  const barcodeEl = document.getElementById('ficha-prod-barcode');
  if (barcodeEl) {
    barcodeEl.value = prod.barcode || '';
  }
  
  document.getElementById('ficha-prod-price').value = prod.price || 0;
  document.getElementById('ficha-prod-cost').value = prod.cost !== undefined ? prod.cost : 0;
  document.getElementById('ficha-prod-precio-tienda').value = prod.precio_tienda !== undefined ? prod.precio_tienda : 0;
  document.getElementById('ficha-prod-precio-tienda-mayorista').value = prod.precio_tienda_mayorista !== undefined ? prod.precio_tienda_mayorista : 0;
  document.getElementById('ficha-prod-area').value = prod.area || 'NUEVO';

  const dateEl = document.getElementById('ficha-prod-created-at');
  if (dateEl) {
    const now = new Date();
    const fallbackDate = `${String(now.getDate()).padStart(2, '0')}-${String(now.getMonth()+1).padStart(2, '0')}-${now.getFullYear()} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    dateEl.textContent = prod.createdAt || fallbackDate;
  }

  showView('ficha-view');
}

function adjustFichaStock(delta) {
  const stockInput = document.getElementById('ficha-prod-stock');
  if (!stockInput) return;
  let val = parseInt(stockInput.value) || 0;
  val = Math.max(0, val + delta);
  stockInput.value = val;
}

// --- ESCÁNER DE PISTOLA EN FICHA DEL PRODUCTO ---
let _posScannerCallback = null;

function openFichaBarcodeScanner() {
  openPosBarcodeScannerModal((scannedCode) => {
    const input = document.getElementById('ficha-prod-barcode');
    if (input) {
      input.value = scannedCode;
      input.style.borderColor = '#22c55e';
      input.style.boxShadow = '0 0 15px rgba(34, 197, 94, 0.6)';
      setTimeout(() => {
        input.style.borderColor = '';
        input.style.boxShadow = '';
      }, 2000);
    }
    playPosBeep('success');
    showCustomToast(`✅ Código capturado: ${scannedCode}`);
  });
}

function openPosBarcodeScannerModal(callback) {
  _posScannerCallback = callback;
  const modal = document.getElementById('modal-pos-barcode-scanner');
  const input = document.getElementById('pos-scanner-modal-input');
  if (modal) modal.style.display = 'flex';
  if (input) {
    input.value = '';
    setTimeout(() => input.focus(), 150);
  }
}

function closePosBarcodeScannerModal() {
  const modal = document.getElementById('modal-pos-barcode-scanner');
  if (modal) modal.style.display = 'none';
  _posScannerCallback = null;
}

function confirmPosScannerModal() {
  const input = document.getElementById('pos-scanner-modal-input');
  const val = input ? input.value.trim() : '';
  if (!val) {
    alert('⚠️ Por favor apunte la pistola o escriba un código de barras.');
    return;
  }
  const cb = _posScannerCallback;
  closePosBarcodeScannerModal();
  if (typeof cb === 'function') {
    cb(val);
  }
}

function saveFichaProducto() {
  if (currentFichaProdId === null) return;
  const prod = productsDB.find(p => p.id === currentFichaProdId);
  if (!prod) return;

  const oldStock = prod.stock !== undefined ? parseInt(prod.stock) : 0;
  const newStock = parseInt(document.getElementById('ficha-prod-stock').value) || 0;
  const isReducingStock = (newStock < oldStock);

  const authFunc = isReducingStock ? requestStrictMasterOnlyAuth : requestMasterAuth;
  const actionLabel = isReducingStock 
    ? `Descontar stock de "${prod.name}" (${oldStock} ➔ ${newStock} un.)`
    : `Modificar inventario: "${prod.name}"`;

  authFunc(() => {
    const newName = document.getElementById('ficha-prod-name').value.trim().toUpperCase();
    const newMin = parseInt(document.getElementById('ficha-prod-min').value) || 0;
    const newPrice = parseInt(document.getElementById('ficha-prod-price').value) || 0;
    let cambios = [];
    if (prod.name !== newName) cambios.push(`Nombre: "${prod.name}" -> "${newName}"`);
    if (oldStock !== newStock) cambios.push(`Stock: ${oldStock} -> ${newStock}`);
    if (prod.price !== newPrice) cambios.push(`Precio: ${(prod.price || 0).toLocaleString('es-CL')} -> ${newPrice.toLocaleString('es-CL')}`);
    if (prod.min !== newMin) cambios.push(`Mínimo: ${prod.min ?? 2} -> ${newMin}`);
    const detalleAudit = cambios.length > 0 ? cambios.join(", ") : "Ficha actualizada desde PC";

    prod.name = newName;
    prod.stock = newStock;
    prod.min = newMin;
    prod.code = document.getElementById('ficha-prod-code').value.trim().toUpperCase();
    
    const barcodeInput = document.getElementById('ficha-prod-barcode');
    if (barcodeInput) {
      prod.barcode = barcodeInput.value.trim();
    }
    
    prod.price = newPrice;
    prod.cost = parseInt(document.getElementById('ficha-prod-cost').value) || 0;
    prod.precio_tienda = parseInt(document.getElementById('ficha-prod-precio-tienda').value) || 0;
    prod.precio_tienda_mayorista = parseInt(document.getElementById('ficha-prod-precio-tienda-mayorista').value) || 0;
    prod.area = document.getElementById('ficha-prod-area').value.trim().toUpperCase();
    prod.local = prod.local || (typeof currentUserLocal !== 'undefined' ? currentUserLocal : "SANTIAGO");
    prod.user = prod.user || (typeof currentUserName !== 'undefined' ? currentUserName : "Sheyla");
    window._isCreatingNewProd = false;
    window._newDraftProdId = null;

    localStorage.setItem('rm_products_db', JSON.stringify(productsDB));
    syncCloudProduct(prod);
    registrarAuditoria(prod.id, prod.name, "EDITAR", detalleAudit);

    alert('✔️ Ficha del producto guardada exitosamente.');
    backFromFicha();
  }, actionLabel);
}

function deleteFichaProducto() {
  if (currentFichaProdId === null) return;
  const prod = productsDB.find(p => p.id === currentFichaProdId);
  if (!prod) return;

  requestStrictMasterOnlyAuth(async () => {
    registrarAuditoria(prod.id, prod.name, "ELIMINAR", `Producto "${prod.name}" (código: ${prod.code}) eliminado de la base de datos desde la PC.`);
    productsDB = productsDB.filter(p => p.id !== currentFichaProdId);
    localStorage.setItem('rm_products_db', JSON.stringify(productsDB));
    
    try {
      await supabaseClient.from('productos').delete().eq('id', currentFichaProdId);
      console.log("🗑️ Producto eliminado de Supabase.");
    } catch (err) {
      console.error("Error al eliminar en Supabase:", err);
    }

    alert('🗑️ Producto eliminado exitosamente con autorización de Clave Maestra.');
    backFromFicha();
  }, `Eliminar producto: "${prod.name}"`);
}

// --- HISTORIAL DE VENTAS Y FACTURAS ---
function renderHistory() {
  renderSalesHistory();
}

const HIST_ITEMS_PER_PAGE = 6;
let currentHistPage = 1;
const loadedHistoryRangeKeys = new Set();

async function ensureCloudHistoryForFilter(year, month, day) {
  if (!supabaseClient || !year) return;
  const rangeKey = `${year}-${month || 'ALL'}-${day || 'ALL'}`;
  if (loadedHistoryRangeKeys.has(rangeKey)) return;
  loadedHistoryRangeKeys.add(rangeKey);

  try {
    const y = parseInt(year, 10);
    const mStart = month ? parseInt(month, 10) - 1 : 0;
    const mEnd = month ? parseInt(month, 10) - 1 : 11;
    const dStart = day ? parseInt(day, 10) : 1;
    const dEnd = day ? parseInt(day, 10) : new Date(y, mEnd + 1, 0).getDate();

    const startIso = new Date(y, mStart, dStart, 0, 0, 0, 0).toISOString();
    const endIso = new Date(y, mEnd, dEnd, 23, 59, 59, 999).toISOString();

    let fetched = [];
    let from = 0;
    const pageSize = 1000;
    while (true) {
      const { data, error } = await supabaseClient
        .from('ventas')
        .select('*')
        .gte('creado_en', startIso)
        .lte('creado_en', endIso)
        .order('id', { ascending: false })
        .range(from, from + pageSize - 1);
      if (error || !data || data.length === 0) break;
      fetched = fetched.concat(data);
      if (data.length < pageSize) break;
      from += pageSize;
    }

    if (fetched.length > 0) {
      let added = 0;
      const existingIds = new Set(salesHistory.map(s => s.id).filter(Boolean));
      const existingFolios = new Set(salesHistory.map(s => s.folio).filter(Boolean));
      fetched.forEach(v => {
        if (existingIds.has(v.id) || (v.folio && existingFolios.has(v.folio))) return;
        let itemsArr = [];
        try { itemsArr = JSON.parse(v.detalle_json || '[]'); } catch(e) {}
        salesHistory.push({
          id: v.id,
          folio: v.folio || `RM-${v.id}`,
          date: normalizeDate(v.creado_en),
          user: v.cajera || 'Sheyla',
          doc: (v.folio && v.folio.includes('RM')) ? 'NOTA DE VENTA' : 'BOLETA',
          total: parseInt(v.total) || 0,
          status: v.estado || 'EMITIDO',
          pay: v.metodo_pago || 'EFECTIVO',
          items: itemsArr
        });
        added++;
      });
      if (added > 0) {
        salesHistory.sort((a, b) => (b.id || 0) - (a.id || 0));
        renderSalesHistory(true);
      }
    }
  } catch (e) {
    console.warn('No se pudo cargar historial extendido desde la nube:', e);
  }
}

function changeHistPage(action) {
  const totalPages = window._histTotalPages || 1;
  if (action === 'first') currentHistPage = 1;
  else if (action === 'prev') { if (currentHistPage > 1) currentHistPage--; }
  else if (action === 'next') { if (currentHistPage < totalPages) currentHistPage++; }
  else if (action === 'last') currentHistPage = totalPages;
  renderSalesHistory(true);
}

function renderSalesHistory(skipCloudFetch = false) {
  const tbody = document.getElementById('history-table-body');
  const totalVal = document.getElementById('history-header-total');
  if (!tbody) return;

  tbody.innerHTML = '';
  let sumTotal = 0;
  let sumEfectivo = 0;
  let sumTarjeta = 0;
  let sumTransf = 0;

  const daySelect = document.getElementById('history-day-select');
  const monthSelect = document.getElementById('history-month-select');
  const yearSelect = document.getElementById('history-year-select');

  const selectedDay = daySelect ? daySelect.value : '';
  const selectedMonth = monthSelect ? monthSelect.value : '';
  const selectedYear = yearSelect ? yearSelect.value : '';

  if (!skipCloudFetch && selectedYear) {
    ensureCloudHistoryForFilter(selectedYear, selectedMonth, selectedDay);
  }

  // Filter sales by selected date and store
  const filtered = salesHistory.filter((sale) => {
    if (!isEventInCurrentLocal(sale.user, sale)) return false;
    const saleDate = sale.date || '';
    const dateOnly = saleDate.split(' ')[0];
    const parts = dateOnly.split('-');
    if (parts.length === 3) {
      let dayStr = '', monthStr = '', yearStr = '';
      if (parts[0].length === 4) {
        yearStr = parts[0]; monthStr = parts[1]; dayStr = parts[2];
      } else {
        dayStr = parts[0]; monthStr = parts[1]; yearStr = parts[2];
      }
      if (selectedDay && dayStr !== selectedDay) return false;
      if (selectedMonth && monthStr !== selectedMonth) return false;
      if (selectedYear && yearStr !== selectedYear) return false;
    }
    return true;
  });

  // Calculate totals from ALL filtered (not just current page)
  filtered.forEach(sale => {
    sumTotal += (sale.total || 0);
    const payType = (sale.pay || '').toUpperCase();
    if (payType.includes('EFECTIVO')) sumEfectivo += sale.total;
    else if (payType.includes('TARJETA') || payType.includes('DÉBITO') || payType.includes('CRÉDITO')) sumTarjeta += sale.total;
    else if (payType.includes('TRANSF')) sumTransf += sale.total;
  });

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filtered.length / HIST_ITEMS_PER_PAGE));
  window._histTotalPages = totalPages;
  if (currentHistPage > totalPages) currentHistPage = totalPages;
  if (currentHistPage < 1) currentHistPage = 1;

  const pageInfoEl = document.getElementById('history-page-info');
  if (pageInfoEl) pageInfoEl.textContent = `Pág. ${currentHistPage} de ${totalPages}`;

  const paginated = filtered.slice((currentHistPage - 1) * HIST_ITEMS_PER_PAGE, currentHistPage * HIST_ITEMS_PER_PAGE);

  paginated.forEach((sale, relIdx) => {
    const idx = salesHistory.indexOf(sale);
    const isAnulado = sale.status === 'ANULADO';
    const tr = document.createElement('tr');
    tr.style.borderBottom = '2px solid #F1F5F9';
    tr.style.height = '80px';
    tr.style.color = isAnulado ? '#991B1B' : '#1E293B';
    if (isAnulado) {
      tr.style.background = '#FEF2F2';
      tr.style.textDecoration = 'line-through';
      tr.style.opacity = '0.75';
    }
    const nowStr = `${String(new Date().getDate()).padStart(2,'0')}-${String(new Date().getMonth()+1).padStart(2,'0')}-${new Date().getFullYear()} ${new Date().toLocaleTimeString('es-CL')}`;
    let displayDate = sale.date || sale.time || nowStr;
    if (displayDate && displayDate.includes('-')) {
      const p = displayDate.trim().split(' ');
      const dp = p[0].split('-');
      if (dp.length === 3 && dp[0].length === 4) {
        displayDate = `${dp[2]}-${dp[1]}-${dp[0]} ${p[1] || ''}`;
      }
    }
    const displayTotal = sale.originalTotal !== undefined ? sale.originalTotal : sale.total;
    tr.innerHTML = `
      <td style="padding: 16px 6px; text-align: center;"><input type="checkbox" style="width: 22px; height: 22px; cursor: pointer;" ${isAnulado ? 'disabled' : ''}></td>
      <td style="padding: 16px 8px; font-weight: bold; color: #475569; font-size: 18px;">${escHtml(displayDate)}</td>
      <td style="padding: 16px 8px; font-weight: bold; color: #334155; font-size: 18px;">${escHtml(sale.user || 'Sheyla')}</td>
      <td style="padding: 16px 8px; font-weight: bold; color: #0284C7; font-size: 18px;">${escHtml(sale.doc || 'NOTA DE VENTA')} ${sale.folio ? '(' + escHtml(sale.folio) + ')' : ''}</td>
      <td style="padding: 16px 8px; font-weight: 900; color: ${isAnulado ? '#DC2626' : '#0F172A'}; font-size: 20px;">$${displayTotal.toLocaleString('es-CL')}</td>
      <td style="padding: 16px 8px; font-weight: bold; color: ${isAnulado ? '#DC2626' : '#0EA5E9'}; font-size: 18px;">${escHtml(sale.status || 'EMITIDO')}</td>
      <td style="padding: 16px 8px; font-weight: bold; color: #64748B; font-size: 18px;">${escHtml(sale.pay || '')}</td>
      <td style="padding: 16px 8px; text-align: right; white-space: nowrap;">
        <button onclick="printSaleCopy(${idx})" style="background: #1E1B4B; color: white; border: none; border-radius: 8px; padding: 10px 18px; font-size: 16px; font-weight: bold; cursor: pointer; margin-left: 4px; box-shadow: 0 2px 6px rgba(0,0,0,0.3);"><i class="fa-solid fa-print"></i> Imprimir</button>
        ${isAnulado 
          ? `<span style="background: #FEE2E2; color: #991B1B; padding: 10px 14px; border-radius: 8px; font-weight: bold; font-size: 15px; border: 1px solid #F87171; margin-left: 4px;">ANULADO</span>`
          : `<button onclick="deleteSaleItem(${idx})" style="background: #EF4444; color: white; border: none; border-radius: 8px; padding: 10px 16px; font-size: 16px; font-weight: bold; cursor: pointer; margin-left: 4px; box-shadow: 0 2px 6px rgba(239,68,68,0.4);"><i class="fa-solid fa-circle-minus"></i> Anular</button>`
        }
      </td>
    `;
    tbody.appendChild(tr);
  });

  if (totalVal) totalVal.textContent = `$${sumTotal.toLocaleString('es-CL')}.-`;

  const badgeEf = document.getElementById('badge-efectivo');
  const badgeTar = document.getElementById('badge-tarjeta');
  const badgeTr = document.getElementById('badge-transferencia');

  if (badgeEf) badgeEf.textContent = `Pagos en Efectivo $${sumEfectivo.toLocaleString('es-CL')}.-`;
  if (badgeTar) badgeTar.textContent = `Pagos con Tarjeta $${sumTarjeta.toLocaleString('es-CL')}.-`;
  if (badgeTr) badgeTr.textContent = `Pagos con Transferencias $${sumTransf.toLocaleString('es-CL')}.-`;
}

function printSaleCopy(index) {
  const sale = salesHistory[index];
  if (!sale) return;

  const total = sale.originalTotal !== undefined ? sale.originalTotal : (sale.total || 0);
  const netSubtotal = Math.round(total / 1.19);
  const tax = total - netSubtotal;

  let itemsSummary = '';
  if (sale.items && Array.isArray(sale.items) && sale.items.length > 0) {
    sale.items.forEach(item => {
      const itemTotal = Math.round((item.price || 0) * (item.qty || 1));
      itemsSummary += `<div style="display: flex; justify-content: space-between; margin-bottom: 6px; align-items: flex-start;">
        <div style="padding-right: 10px; flex: 1;">(${item.qty || 1})  ${escHtml((item.name || 'Producto').toUpperCase())}</div>
        <div style="white-space: nowrap;">$${itemTotal.toLocaleString('es-CL')}</div>
      </div>`;
    });
  } else {
    itemsSummary = `<div style="text-align: center; color: #64748B; padding: 10px 0;">Venta General — ${escHtml(sale.doc || 'Nota de Venta')}</div>`;
  }

  const folioEl = document.getElementById('receipt-order-folio');
  const dateEl = document.getElementById('receipt-date-time');
  const listEl = document.getElementById('receipt-items-list');
  const netoEl = document.getElementById('receipt-neto-val');
  const ivaEl = document.getElementById('receipt-iva-val');
  const payEl = document.getElementById('receipt-pay-method');
  const totalEl = document.getElementById('receipt-total-val');
  const docTitleEl = document.getElementById('receipt-document-title');
  if (docTitleEl) docTitleEl.textContent = "ORDEN DE VENTA";
  if (folioEl) {
    const cleanFolio = (sale.folio || '').replace('RM-', '');
    folioEl.textContent = `N° ${cleanFolio} (COPIA)`;
  }
  if (dateEl) dateEl.textContent = `FECHA EMISIÓN: ${sale.date || ''}`;
  if (listEl) listEl.innerHTML = itemsSummary;
  if (netoEl) netoEl.textContent = `MONTO NETO: $${netSubtotal.toLocaleString('es-CL')}`;
  if (ivaEl) ivaEl.textContent = `MONTO IVA: $${tax.toLocaleString('es-CL')}`;
  if (payEl) payEl.textContent = `MÉTODO DE PAGO: ${sale.pay || 'EFECTIVO'}`;
  if (totalEl) totalEl.textContent = `$${total.toLocaleString('es-CL')}`;

  applyCloudBranding();
  openModal('modal-receipt');
}

let pendingAnularIndex = -1;
let currentReturnItems = [];

function deleteSaleItem(index) {
  const sale = salesHistory[index];
  if (!sale) return;
  if (sale.status === 'ANULADO') {
    showCustomToast('⚠️ Esta boleta ya se encuentra anulada en su totalidad.');
    return;
  }

  pendingAnularIndex = index;

  const docEl = document.getElementById('anular-doc-folio');
  if (docEl) docEl.textContent = `${sale.doc || 'BOLETA'} ${sale.folio ? '#' + sale.folio : '#' + (index+1)}`;

  const montoEl = document.getElementById('anular-monto-total');
  const originalTotal = sale.originalTotal !== undefined ? sale.originalTotal : (sale.total || 0);
  if (montoEl) montoEl.textContent = `$${originalTotal.toLocaleString('es-CL')}`;

  const fechaEl = document.getElementById('anular-fecha-cajera');
  if (fechaEl) fechaEl.textContent = `${sale.date || ''} - Cajera: ${sale.user || 'Sheyla'}`;

  const payEl = document.getElementById('anular-medio-pago');
  if (payEl) payEl.textContent = `${sale.pay || 'EFECTIVO'}`;

  if (sale.items && Array.isArray(sale.items) && sale.items.length > 0) {
    currentReturnItems = sale.items.map(item => ({
      ...item,
      qty: item.qty || 1,
      price: item.price || 0,
      returnQty: 0
    }));
  } else {
    currentReturnItems = [];
  }

  renderReturnItems();
  openModal('modal-anular-venta');
}

function renderReturnItems() {
  const container = document.getElementById('anular-items-container');
  if (!container) return;

  const sale = salesHistory[pendingAnularIndex];
  const originalTotal = sale ? (sale.originalTotal !== undefined ? sale.originalTotal : (sale.total || 0)) : 0;

  if (currentReturnItems.length === 0) {
    container.innerHTML = `<div style="padding: 20px; text-align: center; color: #64748B; font-weight: bold;">⚠️ Venta sin detalle de productos especificado.<br>Solo está disponible la anulación total de la boleta.</div>`;
    const btnDevParcial = document.getElementById('btn-dev-parcial');
    if (btnDevParcial) btnDevParcial.style.display = 'none';
    const liveRet = document.getElementById('live-return-monto');
    const liveRem = document.getElementById('live-remain-monto');
    if (liveRet) liveRet.textContent = `$0`;
    if (liveRem) liveRem.textContent = `$0`;
    return;
  }

  container.innerHTML = '';
  let totalReturnMonto = 0;
  let totalOriginalQty = 0;
  let totalReturnedQty = 0;

  currentReturnItems.forEach((item, idx) => {
    totalOriginalQty += item.qty;
    totalReturnedQty += item.returnQty;
    const itemReturnMonto = item.price * item.returnQty;
    totalReturnMonto += itemReturnMonto;

    const card = document.createElement('div');
    card.style.background = item.returnQty > 0 ? "#FFF1F2" : "white";
    card.style.border = item.returnQty > 0 ? "2px solid #F43F5E" : "1px solid #CBD5E1";
    card.style.borderRadius = "14px";
    card.style.padding = "14px 18px";
    card.style.display = "flex";
    card.style.justifyContent = "space-between";
    card.style.alignItems = "center";
    card.style.transition = "all 0.2s";

    card.innerHTML = `
      <div style="flex: 1; padding-right: 15px;">
        <span style="font-size: 18px; font-weight: 900; color: #1E293B; display: block; margin-bottom: 4px;">📦 ${escHtml((item.name || '').toUpperCase())}</span>
        <span style="font-size: 14px; color: #64748B; font-weight: bold;">Comprados: <strong style="color: #0F172A;">${item.qty} unid.</strong> | Precio: <strong>$${item.price.toLocaleString('es-CL')} c/u</strong></span>
      </div>
      <div style="display: flex; align-items: center; gap: 12px; background: #F8FAFC; padding: 6px 12px; border-radius: 14px; border: 1px solid #E2E8F0;">
        <button onclick="changeReturnQty(${idx}, -1)" style="width: 50px; height: 50px; font-size: 24px; font-weight: 900; background: ${item.returnQty > 0 ? '#E2E8F0' : '#F1F5F9'}; color: ${item.returnQty > 0 ? '#1E293B' : '#94A3B8'}; border: none; border-radius: 12px; cursor: pointer; box-shadow: 0 2px 4px rgba(0,0,0,0.1); display: flex; align-items: center; justify-content: center;">-</button>
        <div style="min-width: 50px; text-align: center;">
          <span style="font-size: 12px; color: #64748B; font-weight: bold; display: block; line-height: 1;">DEVOLVER</span>
          <span style="font-size: 24px; font-weight: 900; color: ${item.returnQty > 0 ? '#E11D48' : '#334155'};">${item.returnQty}</span>
        </div>
        <button onclick="changeReturnQty(${idx}, 1)" style="width: 50px; height: 50px; font-size: 24px; font-weight: 900; background: ${item.returnQty < item.qty ? '#EF4444' : '#F1F5F9'}; color: ${item.returnQty < item.qty ? 'white' : '#94A3B8'}; border: none; border-radius: 12px; cursor: pointer; box-shadow: 0 2px 4px rgba(0,0,0,0.15); display: flex; align-items: center; justify-content: center;">+</button>
      </div>
    `;
    container.appendChild(card);
  });

  const remainingTotal = Math.max(0, originalTotal - totalReturnMonto);

  const liveRet = document.getElementById('live-return-monto');
  const liveRem = document.getElementById('live-remain-monto');
  if (liveRet) liveRet.textContent = `$${totalReturnMonto.toLocaleString('es-CL')}`;
  if (liveRem) liveRem.textContent = `$${remainingTotal.toLocaleString('es-CL')}`;

  const btnDevParcial = document.getElementById('btn-dev-parcial');
  const btnAnularTotal = document.getElementById('btn-anular-total');

  if (btnDevParcial && btnAnularTotal) {
    if (totalReturnedQty > 0 && totalReturnedQty < totalOriginalQty && totalReturnMonto < originalTotal) {
      btnDevParcial.style.display = 'flex';
      btnDevParcial.innerHTML = `<i class="fa-solid fa-coins"></i> DEVOLVER PARCIAL (-$${totalReturnMonto.toLocaleString('es-CL')})`;
      btnAnularTotal.innerHTML = `<i class="fa-solid fa-trash-can"></i> ANULAR TODO ($${originalTotal.toLocaleString('es-CL')})`;
    } else if (totalReturnedQty === totalOriginalQty && totalReturnedQty > 0) {
      btnDevParcial.style.display = 'none';
      btnAnularTotal.innerHTML = `<i class="fa-solid fa-trash-can"></i> ANULAR BOLETA COMPLETA (100% - $${originalTotal.toLocaleString('es-CL')})`;
    } else {
      btnDevParcial.style.display = 'none';
      btnAnularTotal.innerHTML = `<i class="fa-solid fa-trash-can"></i> ANULAR BOLETA COMPLETA (100% - $${originalTotal.toLocaleString('es-CL')})`;
    }
  }
}

function changeReturnQty(index, delta) {
  if (!currentReturnItems[index]) return;
  const item = currentReturnItems[index];
  const newQty = item.returnQty + delta;
  if (newQty >= 0 && newQty <= item.qty) {
    item.returnQty = newQty;
    renderReturnItems();
  }
}

function confirmarDevolucionParcial() {
  if (pendingAnularIndex < 0 || pendingAnularIndex >= salesHistory.length) return;
  const sale = salesHistory[pendingAnularIndex];
  if (!sale) return;

  let totalReturnMonto = 0;
  let totalReturnedQty = 0;

  currentReturnItems.forEach(item => {
    if (item.returnQty > 0) {
      totalReturnedQty += item.returnQty;
      totalReturnMonto += (item.price * item.returnQty);

      const prod = productsDB.find(p => p.id === item.id) || getActiveStoreProducts().find(p => p.name === item.name);
      if (prod && prod.stock !== undefined) {
        prod.stock += item.returnQty;
      }

      if (sale.items && Array.isArray(sale.items)) {
        const saleItem = sale.items.find(i => i.id === item.id) || sale.items.find(i => i.name === item.name);
        if (saleItem) {
          saleItem.qty -= item.returnQty;
        }
      }
    }
  });

  if (totalReturnedQty === 0) {
    showCustomToast("⚠️ Por favor selecciona al menos 1 producto para devolver con los botones [+]");
    return;
  }

  if (sale.items && Array.isArray(sale.items)) {
    sale.items = sale.items.filter(i => i.qty > 0);
  }

  if (sale.originalTotal === undefined) {
    sale.originalTotal = sale.total || 0;
  }
  sale.total = Math.max(0, sale.originalTotal - totalReturnMonto);
  sale.status = "DEV. PARCIAL";

  localStorage.setItem('rm_sales_history', JSON.stringify(salesHistory));
  localStorage.setItem('rm_products_db', JSON.stringify(productsDB));
  runSupabaseAnulacion(
    sale,
    currentReturnItems.filter(i => i.returnQty > 0),
    sale.status,
    sale.total,
    sale.originalTotal,
    "DEV. PARCIAL"
  );

  const now = new Date();
  const dateStr = `${String(now.getDate()).padStart(2, '0')}-${String(now.getMonth()+1).padStart(2, '0')}-${now.getFullYear()} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;

  const tbody = document.getElementById('cartola-table-body');
  if (tbody) {
    const tr = document.createElement('tr');
    tr.style.background = "#FFF1F2";
    tr.innerHTML = `
      <td style="font-weight: bold; color: #9F1239;">${escHtml(dateStr)}</td>
      <td style="font-weight: bold;">${escHtml(sale.user || 'Sheyla')}</td>
      <td style="font-weight: bold; color: #E11D48;">DEV. PARCIAL</td>
      <td>DEVOLUCIÓN PARCIAL - ${escHtml(sale.doc || 'BOLETA')} ${escHtml(sale.folio || '')}</td>
      <td style="font-weight: bold; color: #E11D48;">$0</td>
      <td>$0</td>
      <td style="font-weight: bold; color: #E11D48;">-$${totalReturnMonto.toLocaleString('es-CL')} (Reverso)</td>
    `;
    tbody.insertBefore(tr, tbody.firstChild);
  }

  renderSalesHistory();
  updateControlTotals();
  if (typeof renderProducts === 'function') renderProducts();
  if (typeof renderPosCatalog === 'function') renderPosCatalog();
  if (typeof renderInventory === 'function') renderInventory();

  closeModal('modal-anular-venta');
  showCustomToast(`✅ Devolución parcial por -$${totalReturnMonto.toLocaleString('es-CL')} registrada. +${totalReturnedQty} productos regresaron al stock.`);
}

function confirmarAnulacionVenta() {
  if (pendingAnularIndex < 0 || pendingAnularIndex >= salesHistory.length) {
    closeModal('modal-anular-venta');
    return;
  }

  const sale = salesHistory[pendingAnularIndex];
  if (!sale || sale.status === 'ANULADO') {
    closeModal('modal-anular-venta');
    return;
  }

  let stockDevueltoCount = 0;
  if (sale.items && Array.isArray(sale.items)) {
    sale.items.forEach(item => {
      const prod = productsDB.find(p => p.id === item.id) || getActiveStoreProducts().find(p => p.name === item.name);
      if (prod && prod.stock !== undefined) {
        prod.stock += (item.qty || 1);
        stockDevueltoCount += (item.qty || 1);
      }
    });
  }

  const montoAnulado = sale.originalTotal !== undefined ? sale.originalTotal : (sale.total || 0);
  sale.status = "ANULADO";
  sale.originalTotal = montoAnulado;
  sale.total = 0;

  localStorage.setItem('rm_sales_history', JSON.stringify(salesHistory));
  localStorage.setItem('rm_products_db', JSON.stringify(productsDB));
  runSupabaseAnulacion(
    sale,
    sale.items,
    sale.status,
    sale.total,
    sale.originalTotal,
    "ANULADO"
  );

  renderSalesHistory();
  updateControlTotals();
  if (typeof renderCartola === 'function') renderCartola();
  if (typeof renderProducts === 'function') renderProducts();
  if (typeof renderPosCatalog === 'function') renderPosCatalog();
  if (typeof renderInventory === 'function') renderInventory();

  closeModal('modal-anular-venta');
  showCustomToast(`✅ Boleta anulada. Se devolvieron +${stockDevueltoCount} productos al stock y -$${montoAnulado.toLocaleString('es-CL')} en ventas.`);
}

// Función para sincronizar anulaciones y devoluciones parciales en Supabase con cola offline de reintentos
async function runSupabaseAnulacion(sale, returnedItems, status, total, originalTotal, type, fromQueue = false) {
  const payload = {
    sale: JSON.parse(JSON.stringify(sale || {})),
    returnedItems: JSON.parse(JSON.stringify(returnedItems || [])),
    status,
    total,
    originalTotal,
    type
  };
  try {
    if (!navigator.onLine || typeof supabaseClient === 'undefined') {
      if (!fromQueue && typeof enqueuePendingAnulacion === 'function') enqueuePendingAnulacion(payload);
      return false;
    }

    // A. Actualizar estado y total de la venta en Supabase
    let errUpd = null;
    if (sale.id) {
      const res = await supabaseClient.from('ventas').update({
        estado: status,
        total: total,
        detalle_json: JSON.stringify(sale.items || [])
      }).eq('id', sale.id);
      errUpd = res.error;
    } else if (sale.folio) {
      const res = await supabaseClient.from('ventas').update({
        estado: status,
        total: total,
        detalle_json: JSON.stringify(sale.items || [])
      }).eq('folio', sale.folio);
      errUpd = res.error;
    }
    if (errUpd) throw errUpd;

    // B. Devolver stock de productos devueltos en Supabase de forma atómica (CAS)
    if (returnedItems && Array.isArray(returnedItems)) {
      for (const item of returnedItems) {
        if (item.id && item.id > 0) {
          const returnedQty = item.returnQty !== undefined ? (parseInt(item.returnQty) || 1) : (parseInt(item.qty) || 1);
          const newStock = await adjustCloudProductStock(item.id, returnedQty);
          registrarAuditoria(item.id, item.name, status === 'ANULADO' ? 'ANULACION' : 'DEVOLUCION', `${status === 'ANULADO' ? 'Anulación' : 'Devolución'} #${sale.folio || ''}: Devuelta(s) +${returnedQty} unidad(es). Stock actual: ${newStock !== null ? newStock : 'pendiente'}`);
        }
      }
    }

    // C. Registrar el reverso en caja_movimientos de Supabase
    const montoDevuelto = originalTotal > total ? (originalTotal - total) : 0;
    const { error: errCaja } = await supabaseClient.from('caja_movimientos').insert({
      tipo: status === 'ANULADO' ? 'ANULACION' : 'RETIRO',
      monto: montoDevuelto,
      motivo: "ANULACIÓN/DEV. " + (sale.folio ? "#" + sale.folio : ''),
      cajera: sale.user || currentUserName || 'Sheyla'
    });
    if (errCaja) throw errCaja;

    return true;
  } catch (err) {
    console.error("Error al registrar la anulación/devolución en Supabase:", err);
    if (!fromQueue && typeof enqueuePendingAnulacion === 'function') {
      enqueuePendingAnulacion(payload);
    }
    return false;
  }
}

// --- HELPER DE FECHAS Y TURNOS ---
function getEventTimestamp(dStr) {
  if (!dStr) return 0;
  const p = dStr.trim().split(' ');
  const dp = p[0].split('-');
  let y = 0, m = 0, d = 0;
  if (dp.length === 3) {
    if (dp[0].length === 4) { y = parseInt(dp[0]); m = parseInt(dp[1])-1; d = parseInt(dp[2]); }
    else { d = parseInt(dp[0]); m = parseInt(dp[1])-1; y = parseInt(dp[2]); }
  }
  const tp = (p[1] || '00:00:00').split(':');
  return new Date(y, m, d, parseInt(tp[0])||0, parseInt(tp[1])||0, parseInt(tp[2])||0).getTime();
}

// Helper functions for Store Independence (Independencia de Locales)
function getUserLocal(userName) {
  if (!userName) return '';
  const norm = userName.trim().toUpperCase().replace(/\s+/g, ' ');
  const u = usersDB.find(x => (x.name || '').trim().toUpperCase().replace(/\s+/g, ' ') === norm);
  if (u && u.local_nombre) return u.local_nombre;
  
  // Anclas por encargadas fijas e historial de rotaciones de personal
  if (norm.includes('SHEYLA')) {
    return 'ALMENDROS 3018 C';
  }
  if (norm.includes('CARMEN')) {
    // Tanto 'CARMEN Y AMY' como 'CARMEN Y GERALD' pertenecen a ALMENDROS 3018 A
    return 'ALMENDROS  3018 A';
  }
  if (norm.includes('HADY')) {
    // 'AMY Y HADY' pertenece a FERIA SANTIAGO
    return 'FERIA SANTIAGO';
  }
  if (norm.includes('GERALD') || norm.includes('AMY') || norm.includes('YULI')) {
    // Cuando 'GERALD' o 'GERALD Y YULI' o 'AMY' están sin 'CARMEN', corresponden a FERIA SANTIAGO
    return 'FERIA SANTIAGO';
  }
  return '';
}

function getEventLocal(eventUser, eventObj) {
  if (eventObj) {
    const refText = ((eventObj.folio || '') + ' ' + (eventObj.desc || '') + ' ' + (eventObj.motivo || '')).toUpperCase();
    if (refText.includes('-ALMC') || refText.includes('ALMC-') || refText.includes('[ALMC]')) return 'ALMENDROS 3018 C';
    if (refText.includes('-FER') || refText.includes('FER-') || refText.includes('[FER]')) return 'FERIA SANTIAGO';
    if (refText.includes('-ALM') || refText.includes('ALM-') || refText.includes('[ALM]')) return 'ALMENDROS  3018 A';

    if (Array.isArray(eventObj.items) && eventObj.items.length > 0) {
      for (const it of eventObj.items) {
        if (it && it.local) return it.local;
      }
    }
  }
  return getUserLocal(eventUser);
}

function isEventInCurrentLocal(eventUser, eventObj = null) {
  if (currentUserRole === 'maestro' || currentUserName === 'Edwin' || currentUserLocal === 'ALL') {
    return true;
  }
  const eventUserLocal = getEventLocal(eventUser, eventObj);
  const uLocal = currentUserLocal || '';
  if (!eventUserLocal || !uLocal) return false;
  
  const normEventLocal = eventUserLocal.trim().toUpperCase().replace(/\s+/g, ' ');
  const normULocal = uLocal.trim().toUpperCase().replace(/\s+/g, ' ');
  return normEventLocal === normULocal;
}

function getLastCierreTimestamp(skipFirstCierre = false) {
  let foundFirst = false;
  let lastTs = 0;
  for (let i = 0; i < cajaMovimientos.length; i++) {
    const mov = cajaMovimientos[i];
    if (mov.type === 'CIERRE' && isEventInCurrentLocal(mov.user, mov)) {
      if (skipFirstCierre && !foundFirst) {
        foundFirst = true;
        continue;
      }
      const ts = getEventTimestamp(mov.date);
      if (ts > lastTs) lastTs = ts;
      break;
    }
  }

  // Protección de Turno Diario Automático:
  // Si no se solicita ver turnos anteriores, el turno activo siempre arranca como mínimo a las 00:00:00 de hoy
  if (!skipFirstCierre) {
    const now = new Date();
    const todayStartTs = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0).getTime();
    if (lastTs < todayStartTs) {
      lastTs = todayStartTs;
    }
  }

  return lastTs;
}

// --- CONTROL DE CAJA ---
function updateControlTotals() {
  const lastCierreTs = getLastCierreTimestamp(false);

  let sumEfectivo = 0;
  let sumTarjeta = 0;
  let sumTransf = 0;
  let sumTotal = 0;

  salesHistory.forEach(sale => {
    if (!isEventInCurrentLocal(sale.user, sale)) return;
    if (lastCierreTs > 0 && getEventTimestamp(sale.date) <= lastCierreTs) return;
    sumTotal += (sale.total || 0);
    const payType = (sale.pay || '').toUpperCase();
    if (payType.includes('EFECTIVO')) sumEfectivo += sale.total;
    else if (payType.includes('TARJETA') || payType.includes('DÉBITO') || payType.includes('CRÉDITO')) sumTarjeta += sale.total;
    else if (payType.includes('TRANSF')) sumTransf += sale.total;
  });

  let sumRetiros = 0;
  let sumDepositos = 0;
  cajaMovimientos.forEach(mov => {
    if (!isEventInCurrentLocal(mov.user, mov)) return;
    if (lastCierreTs > 0 && getEventTimestamp(mov.date) <= lastCierreTs) return;
    if (mov.type === 'RETIRO') sumRetiros += mov.monto;
    if (mov.type === 'DEPOSITO') sumDepositos += mov.monto;
  });

  const efectivoFisico = Math.max(0, sumEfectivo + sumDepositos - sumRetiros);

  const titleTotal = document.getElementById('controlbox-title-total');
  if (titleTotal) titleTotal.textContent = `Control de Caja: Físico $${efectivoFisico.toLocaleString('es-CL')} | Total $${sumTotal.toLocaleString('es-CL')}.-`;

  const elEf = document.getElementById('ctrl-efectivo');
  const elTar = document.getElementById('ctrl-tarjeta');
  const elTr = document.getElementById('ctrl-transf');
  const elTot = document.getElementById('ctrl-total');

  if (elEf) elEf.textContent = `$${efectivoFisico.toLocaleString('es-CL')}`;
  if (elTar) elTar.textContent = `$${sumTarjeta.toLocaleString('es-CL')}`;
  if (elTr) elTr.textContent = `$${sumTransf.toLocaleString('es-CL')}`;
  if (elTot) elTot.textContent = `$${sumTotal.toLocaleString('es-CL')}`;
}

function toggleCartolaHistoryMode() {
  window.rmShowAllCartola = !window.rmShowAllCartola;
  const btn = document.getElementById('btn-cartola-mode');
  if (btn) {
    btn.innerHTML = window.rmShowAllCartola ? '🔒 Ver Solo Turno Actual ($0)' : '📜 Ver Turnos Anteriores';
    btn.style.background = window.rmShowAllCartola ? '#FF6600' : '#1E1B4B';
  }
  renderCartola();
}

function renderCartola() {
  const tbody = document.getElementById('cartola-table-body');
  if (!tbody) return;

  tbody.innerHTML = '';

  let eventos = [];

  cajaMovimientos.forEach(m => {
    if (!isEventInCurrentLocal(m.user, m)) return;
    if (m.type === 'VENTA' || m.type === 'ANULACION') return;
    eventos.push({
      date: m.date || '',
      user: m.user || 'Sheyla',
      type: m.type || 'MOVIMIENTO',
      desc: m.desc || m.motivo || '',
      cargo: (m.type === 'RETIRO' || m.type === 'ANULACION') ? m.monto : 0,
      abono: (m.type === 'DEPOSITO' || m.type === 'VENTA' || m.type === 'APERTURA') ? m.monto : 0,
      saldo: m.monto || 0
    });
  });

  salesHistory.forEach(sale => {
    if (!isEventInCurrentLocal(sale.user, sale)) return;
    if (sale.status === 'ANULADO') {
      eventos.push({
        date: sale.date || '',
        user: sale.user || 'Sheyla',
        type: 'ANULACION',
        desc: `ANULACIÓN DE VENTA - ${sale.doc || 'BOLETA'} #${sale.folio || ''}`,
        cargo: sale.originalTotal || sale.total || 0,
        abono: 0,
        saldo: 0
      });
    } else {
      eventos.push({
        date: sale.date || '',
        user: sale.user || 'Sheyla',
        type: 'VENTA',
        desc: `VENTA CON ${(sale.pay || 'EFECTIVO').toUpperCase()} DESDE PUNTOMAX #${sale.folio || ''}`,
        cargo: 0,
        abono: sale.total || 0,
        saldo: sale.total || 0
      });
    }
  });

  const lastCierreTs = getLastCierreTimestamp(false);
  if (!window.rmShowAllCartola && lastCierreTs > 0) {
    eventos = eventos.filter(ev => getEventTimestamp(ev.date) > lastCierreTs);
  }

  if (eventos.length === 0) {
    const now = new Date();
    const dateStr = `${String(now.getDate()).padStart(2, '0')}-${String(now.getMonth()+1).padStart(2, '0')}-${now.getFullYear()} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    eventos.push({
      date: dateStr,
      user: currentUserName || 'Sheyla',
      type: 'APERTURA',
      desc: lastCierreTs > 0 ? 'NUEVO TURNO LIMPIO EN $0 - CAJA LISTA PARA OPERAR' : 'APERTURA DE CAJA / INICIO DE TURNO',
      cargo: 0,
      abono: 0,
      saldo: 0
    });
  }

  eventos.sort((a, b) => getEventTimestamp(b.date) - getEventTimestamp(a.date));

  // Paginación de Cartola (6 filas por página)
  totalCartolaPages = Math.ceil(eventos.length / CARTOLA_ITEMS_PER_PAGE) || 1;
  if (currentCartolaPage > totalCartolaPages) currentCartolaPage = totalCartolaPages;
  if (currentCartolaPage < 1) currentCartolaPage = 1;

  const pageLabel = document.getElementById('cartola-page-label');
  if (pageLabel) pageLabel.textContent = `Página ${currentCartolaPage} de ${totalCartolaPages}`;

  const pageInput = document.getElementById('cartola-page-input');
  if (pageInput) pageInput.value = currentCartolaPage;

  const startIndex = (currentCartolaPage - 1) * CARTOLA_ITEMS_PER_PAGE;
  const endIndex = startIndex + CARTOLA_ITEMS_PER_PAGE;
  const paginatedEvents = eventos.slice(startIndex, endIndex);

  paginatedEvents.forEach(ev => {
    const tr = document.createElement('tr');
    tr.style.height = "65px"; // Fila grande original para táctil
    if (ev.type === 'RETIRO' || ev.type === 'ANULACION') tr.style.background = "#FEE2E2";
    else if (ev.type === 'DEPOSITO') tr.style.background = "#DCFCE7";
    else if (ev.type === 'CIERRE') tr.style.background = "#EFF6FF";
    else if (ev.type === 'ARQUEO') tr.style.background = "#FEF9C3";

    const cargoStr = ev.cargo > 0 ? `-$${ev.cargo.toLocaleString('es-CL')}` : `$0`;
    const abonoStr = ev.abono > 0 ? `+$${ev.abono.toLocaleString('es-CL')}` : `$0`;
    const saldoStr = ev.abono > 0 ? `+$${ev.abono.toLocaleString('es-CL')}` : (ev.cargo > 0 ? `-$${ev.cargo.toLocaleString('es-CL')}` : `$0`);

    let displayDate = ev.date;
    if (displayDate && displayDate.includes('-')) {
      const p = displayDate.trim().split(' ');
      const dp = p[0].split('-');
      if (dp.length === 3 && dp[0].length === 4) {
        displayDate = `${dp[2]}-${dp[1]}-${dp[0]} ${p[1] || ''}`;
      }
    }

    tr.innerHTML = `
      <td style="font-weight: bold;">${escHtml(displayDate)}</td>
      <td style="font-weight: bold;">${escHtml(ev.user)}</td>
      <td style="font-weight: bold; color: ${ev.cargo > 0 ? '#DC2626' : (ev.abono > 0 ? '#16A34A' : '#1E3A8A')};">${escHtml(ev.type)}</td>
      <td>${escHtml(ev.desc)}</td>
      <td style="font-weight: bold; color: #DC2626;">${cargoStr}</td>
      <td style="font-weight: bold; color: #16A34A;">${abonoStr}</td>
      <td style="font-weight: bold; color: #0F172A;">${saldoStr}</td>
    `;
    tbody.appendChild(tr);
  });
}

// Variables globales de paginación de Cartola de Movimientos
let currentCartolaPage = 1;
let totalCartolaPages = 1;
const CARTOLA_ITEMS_PER_PAGE = 6;

function setCartolaPage(page) {
  if (page < 1 || page > totalCartolaPages) return;
  currentCartolaPage = page;
  renderCartola();
}

function changeCartolaPage(delta) {
  const newPage = currentCartolaPage + delta;
  if (newPage >= 1 && newPage <= totalCartolaPages) {
    currentCartolaPage = newPage;
    renderCartola();
  }
}

// --- ARQUEO DE CAJA (MONEDAS Y BILLETES) ---
let arqueoState = {
  500: 0, 100: 0, 50: 0, 10: 0,
  20000: 0, 10000: 0, 5000: 0, 2000: 0, 1000: 0
};
let currentArqueoTab = 'billetes'; // 'billetes' o 'monedas'

function initArqueo() {
  // Reiniciar contadores o mantenerlos
  for (let denom in arqueoState) {
    arqueoState[denom] = 0;
  }
  currentArqueoTab = 'billetes';
  document.getElementById('arqueo-billetes').style.display = 'flex';
  document.getElementById('arqueo-monedas').style.display = 'none';
  document.getElementById('arqueo-mode-label').textContent = 'BILLETES (1/2)';
  updateArqueoUI();
}

function toggleArqueoTab(dir) {
  const modPan = document.getElementById('arqueo-monedas');
  const bilPan = document.getElementById('arqueo-billetes');
  const label = document.getElementById('arqueo-mode-label');

  if (currentArqueoTab === 'billetes') {
    currentArqueoTab = 'monedas';
    bilPan.style.display = 'none';
    modPan.style.display = 'flex';
    label.textContent = 'MONEDAS (2/2)';
  } else {
    currentArqueoTab = 'billetes';
    modPan.style.display = 'none';
    bilPan.style.display = 'flex';
    label.textContent = 'BILLETES (1/2)';
  }
}

function changeDenom(denom, delta) {
  if (arqueoState[denom] + delta >= 0) {
    arqueoState[denom] += delta;
    updateArqueoUI();
  }
}

function updateArqueoUI() {
  let totalSum = 0;
  for (let denom in arqueoState) {
    const val = parseInt(denom);
    const cnt = arqueoState[denom];
    const sub = val * cnt;
    totalSum += sub;

    const cntEl = document.getElementById(`cnt-${val}`);
    const subEl = document.getElementById(`sub-${val}`);
    if (cntEl) cntEl.textContent = cnt;
    if (subEl) subEl.textContent = `$${sub.toLocaleString('es-CL')}`;
  }

  const titleVal = document.getElementById('arqueo-title-val');
  if (titleVal) {
    titleVal.textContent = `Realizar Arqueo $${totalSum.toLocaleString('es-CL')}.-`;
  }
}

function getCalculatedEfectivoDisponible() {
  const lastCierreTs = getLastCierreTimestamp(false);
  let sumEfectivo = 0;
  let sumRetiros = 0;
  let sumDepositos = 0;
  
  salesHistory.forEach(sale => {
    if (!isEventInCurrentLocal(sale.user, sale)) return;
    if (lastCierreTs > 0 && getEventTimestamp(sale.date) <= lastCierreTs) return;
    const payType = (sale.pay || '').toUpperCase();
    if (payType.includes('EFECTIVO')) sumEfectivo += (sale.total || 0);
  });

  cajaMovimientos.forEach(mov => {
    if (!isEventInCurrentLocal(mov.user, mov)) return;
    if (lastCierreTs > 0 && getEventTimestamp(mov.date) <= lastCierreTs) return;
    if (mov.type === 'RETIRO') sumRetiros += mov.monto;
    if (mov.type === 'DEPOSITO') sumDepositos += mov.monto;
  });

  return Math.max(0, sumEfectivo + sumDepositos - sumRetiros);
}

function saveArqueo() {
  let totalContado = 0;
  for (let denom in arqueoState) {
    totalContado += parseInt(denom) * arqueoState[denom];
  }

  const lastCierreTs = getLastCierreTimestamp(false);
  let sumEfectivoSis = 0;
  let sumTarjeta = 0;
  let sumTransf = 0;
  let sumTotal = 0;

  salesHistory.forEach(sale => {
    if (!isEventInCurrentLocal(sale.user, sale)) return;
    if (lastCierreTs > 0 && getEventTimestamp(sale.date) <= lastCierreTs) return;
    sumTotal += (sale.total || 0);
    const payType = (sale.pay || '').toUpperCase();
    if (payType.includes('EFECTIVO')) sumEfectivoSis += sale.total;
    else if (payType.includes('TARJETA') || payType.includes('DÉBITO') || payType.includes('CRÉDITO')) sumTarjeta += sale.total;
    else if (payType.includes('TRANSF')) sumTransf += sale.total;
  });

  let sumRetiros = 0;
  let sumDepositos = 0;
  cajaMovimientos.forEach(mov => {
    if (!isEventInCurrentLocal(mov.user, mov)) return;
    if (lastCierreTs > 0 && getEventTimestamp(mov.date) <= lastCierreTs) return;
    if (mov.type === 'RETIRO') sumRetiros += mov.monto;
    if (mov.type === 'DEPOSITO') sumDepositos += mov.monto;
  });
  sumEfectivoSis = Math.max(0, sumEfectivoSis + sumDepositos - sumRetiros);

  const now = new Date();
  const dateStr = `${String(now.getDate()).padStart(2, '0')}-${String(now.getMonth()+1).padStart(2, '0')}-${now.getFullYear()} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;

  cajaMovimientos.unshift({ type: 'ARQUEO', monto: totalContado, desc: `CONTEO FÍSICO: $${totalContado.toLocaleString('es-CL')} (SISTEMA: $${sumEfectivoSis.toLocaleString('es-CL')})`, date: dateStr, user: currentUserName || 'Sheyla' });
  localStorage.setItem('rm_caja_movimientos', JSON.stringify(cajaMovimientos));
  syncCloudCaja({ type: 'ARQUEO', monto: totalContado, motivo: `CONTEO FÍSICO: $${totalContado.toLocaleString('es-CL')}`, user: currentUserName || 'Sheyla' });
  renderCartola();

  // Llenar Reporte Detallado de Cuadre
  const repDate = document.getElementById('rep-date');
  if (repDate) repDate.textContent = `Fecha: ${dateStr}`;
  
  const elEfSis = document.getElementById('rep-efectivo-sis');
  const elEfReal = document.getElementById('rep-efectivo-real');
  const elTar = document.getElementById('rep-tarjeta');
  const elTr = document.getElementById('rep-transf');
  const elTotGen = document.getElementById('rep-total-gen');

  if (elEfSis) elEfSis.textContent = `$${sumEfectivoSis.toLocaleString('es-CL')}`;
  if (elEfReal) elEfReal.textContent = `$${totalContado.toLocaleString('es-CL')}`;
  if (elTar) elTar.textContent = `$${sumTarjeta.toLocaleString('es-CL')}`;
  if (elTr) elTr.textContent = `$${sumTransf.toLocaleString('es-CL')}`;
  if (elTotGen) elTotGen.textContent = `$${sumTotal.toLocaleString('es-CL')}`;

  const diff = totalContado - sumEfectivoSis;
  const cuadreBox = document.getElementById('rep-cuadre-box');
  if (cuadreBox) {
    if (diff === 0) {
      cuadreBox.style.background = "#DCFCE7";
      cuadreBox.style.color = "#166534";
      cuadreBox.style.border = "2px solid #16A34A";
      cuadreBox.innerHTML = "✅ CAJA PERFECTAMENTE CUADRADA ($0 diferencia)";
    } else if (diff < 0) {
      cuadreBox.style.background = "#FEE2E2";
      cuadreBox.style.color = "#991B1B";
      cuadreBox.style.border = "2px solid #EF4444";
      cuadreBox.innerHTML = `❌ FALTANTE DE CAJA: -$${Math.abs(diff).toLocaleString('es-CL')} (Falta dinero en cajón)`;
    } else {
      cuadreBox.style.background = "#FEF9C3";
      cuadreBox.style.color = "#854D0E";
      cuadreBox.style.border = "2px solid #EAB308";
      cuadreBox.innerHTML = `⚠️ SOBRANTE DE CAJA: +$${diff.toLocaleString('es-CL')} (Hay dinero de más en cajón)`;
    }
  }

  openModal('modal-arqueo-report');
}

function ejecutarCierreTurno() {
  const prevCierreTs = getLastCierreTimestamp(false);

  let sumEfectivoSis = 0;
  let sumTarjeta = 0;
  let sumTransf = 0;
  let sumTotal = 0;

  salesHistory.forEach(sale => {
    if (!isEventInCurrentLocal(sale.user, sale)) return;
    if (prevCierreTs > 0 && getEventTimestamp(sale.date) <= prevCierreTs) return;
    sumTotal += (sale.total || 0);
    const payType = (sale.pay || '').toUpperCase();
    if (payType.includes('EFECTIVO')) sumEfectivoSis += sale.total;
    else if (payType.includes('TARJETA') || payType.includes('DÉBITO') || payType.includes('CRÉDITO')) sumTarjeta += sale.total;
    else if (payType.includes('TRANSF')) sumTransf += sale.total;
  });

  let sumRetiros = 0;
  let sumDepositos = 0;
  cajaMovimientos.forEach(mov => {
    if (!isEventInCurrentLocal(mov.user, mov)) return;
    if (prevCierreTs > 0 && getEventTimestamp(mov.date) <= prevCierreTs) return;
    if (mov.type === 'RETIRO') sumRetiros += mov.monto;
    if (mov.type === 'DEPOSITO') sumDepositos += mov.monto;
  });
  sumEfectivoSis = Math.max(0, sumEfectivoSis + sumDepositos - sumRetiros);

  const now = new Date();
  const dateStr = `${String(now.getDate()).padStart(2, '0')}-${String(now.getMonth()+1).padStart(2, '0')}-${now.getFullYear()} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;

  cajaMovimientos.unshift({ type: 'CIERRE', monto: sumTotal, desc: `CIERRE DE TURNO Y BALANCE GENERAL DE CAJA`, date: dateStr, user: currentUserName || 'Sheyla' });
  localStorage.setItem('rm_caja_movimientos', JSON.stringify(cajaMovimientos));
  syncCloudCaja({ type: 'CIERRE', monto: sumTotal, motivo: `CIERRE DE TURNO Y BALANCE GENERAL DE CAJA`, user: currentUserName || 'Sheyla' });
  renderCartola();
  updateControlTotals();

  // Respaldo automático al realizar Cierre de Turno
  if (typeof downloadSystemBackup === 'function') {
    downloadSystemBackup();
  }

  // Llenar Reporte Detallado de Cierre
  const repDate = document.getElementById('rep-date');
  if (repDate) repDate.textContent = `Fecha: ${dateStr}`;
  
  const elEfSis = document.getElementById('rep-efectivo-sis');
  const elEfReal = document.getElementById('rep-efectivo-real');
  const elTar = document.getElementById('rep-tarjeta');
  const elTr = document.getElementById('rep-transf');
  const elTotGen = document.getElementById('rep-total-gen');

  if (elEfSis) elEfSis.textContent = `$${sumEfectivoSis.toLocaleString('es-CL')}`;
  if (elEfReal) elEfReal.textContent = `$${sumEfectivoSis.toLocaleString('es-CL')}`;
  if (elTar) elTar.textContent = `$${sumTarjeta.toLocaleString('es-CL')}`;
  if (elTr) elTr.textContent = `$${sumTransf.toLocaleString('es-CL')}`;
  if (elTotGen) elTotGen.textContent = `$${sumTotal.toLocaleString('es-CL')}`;

  const cuadreBox = document.getElementById('rep-cuadre-box');
  if (cuadreBox) {
    cuadreBox.style.background = "#EFF6FF";
    cuadreBox.style.color = "#1E3A8A";
    cuadreBox.style.border = "2px solid #3B82F6";
    cuadreBox.innerHTML = "🔒 CIERRE DE TURNO REALIZADO Y REGISTRADO EN CARTOLA";
  }

  openModal('modal-arqueo-report');
}

let currentRetiroVal = "0";

function ejecutarRetiroCaja() {
  const disp = getCalculatedEfectivoDisponible();
  const dispEl = document.getElementById('retiro-efectivo-disponible');
  if (dispEl) dispEl.textContent = `$${disp.toLocaleString('es-CL')}.-`;

  currentRetiroVal = "0";
  updateRetiroDisplay();

  openModal('modal-retiro-caja');
}

function updateRetiroDisplay() {
  const disp = document.getElementById('retiro-monto-display');
  const valNum = parseInt(currentRetiroVal) || 0;
  if (disp) disp.textContent = `$${valNum.toLocaleString('es-CL')}`;
}

function pressRetiroNum(numStr) {
  if (currentRetiroVal === "0") {
    currentRetiroVal = numStr;
  } else {
    if (currentRetiroVal.length < 8) {
      currentRetiroVal += numStr;
    }
  }
  updateRetiroDisplay();
}

function pressRetiroClear() {
  if (currentRetiroVal.length <= 1) {
    currentRetiroVal = "0";
  } else {
    currentRetiroVal = currentRetiroVal.slice(0, -1);
  }
  updateRetiroDisplay();
}

function seleccionarRetiroTotal() {
  const disp = getCalculatedEfectivoDisponible();
  currentRetiroVal = disp.toString();
  updateRetiroDisplay();
}

let pendingRetiroMonto = 0;

function confirmarRetiroCaja() {
  const monto = parseInt(currentRetiroVal) || 0;
  if (monto <= 0) {
    showCustomToast("⚠️ Por favor ingresa un monto mayor a $0.");
    return;
  }

  pendingRetiroMonto = monto;
  closeModal('modal-retiro-caja');

  const titleEl = document.getElementById('retiro-motivo-title');
  if (titleEl) {
    titleEl.textContent = `Realizar retiro por $${monto.toLocaleString('es-CL')}`;
  }

  const inputEl = document.getElementById('retiro-motivo-input');
  if (inputEl) {
    inputEl.value = "";
  }

  openModal('modal-retiro-motivo');
}

function pressMotivoKey(key) {
  const input = document.getElementById('retiro-motivo-input');
  if (!input) return;
  if (key === 'BACKSPACE') {
    input.value = input.value.slice(0, -1);
  } else if (key === 'SPACE') {
    input.value += ' ';
  } else {
    input.value += key;
  }
}

function finalizarRetiroMotivo() {
  const monto = pendingRetiroMonto || 0;
  if (monto <= 0) {
    closeModal('modal-retiro-motivo');
    return;
  }

  const inputEl = document.getElementById('retiro-motivo-input');
  const motivoText = inputEl && inputEl.value.trim() ? inputEl.value.trim().toUpperCase() : "ENTREGA O PAGO VARIOS";

  const now = new Date();
  const dateStr = `${String(now.getDate()).padStart(2, '0')}-${String(now.getMonth()+1).padStart(2, '0')}-${now.getFullYear()} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;

  cajaMovimientos.unshift({ type: 'RETIRO', monto: monto, desc: `RETIRO DE CAJA - ${motivoText}`, date: dateStr, user: currentUserName || 'Sheyla' });
  localStorage.setItem('rm_caja_movimientos', JSON.stringify(cajaMovimientos));
  syncCloudCaja({ type: 'RETIRO', monto: monto, motivo: motivoText, user: currentUserName || 'Sheyla' });
  renderCartola();

  closeModal('modal-retiro-motivo');
  updateControlTotals();
  showCustomToast(`💸 Retiro de $${monto.toLocaleString('es-CL')} registrado. Motivo: ${motivoText}`);
  
  // Abrir el cajón portabilletes nativamente
  kickCashDrawer();
}

let currentDepositoVal = "0";

function ejecutarDepositoCaja() {
  const disp = getCalculatedEfectivoDisponible();
  const dispEl = document.getElementById('deposito-efectivo-disponible');
  if (dispEl) dispEl.textContent = `$${disp.toLocaleString('es-CL')}.-`;

  currentDepositoVal = "0";
  updateDepositoDisplay();

  openModal('modal-deposito-caja');
}

function updateDepositoDisplay() {
  const disp = document.getElementById('deposito-monto-display');
  const valNum = parseInt(currentDepositoVal) || 0;
  if (disp) disp.textContent = `$${valNum.toLocaleString('es-CL')}`;
}

function pressDepositoNum(numStr) {
  if (currentDepositoVal === "0") {
    currentDepositoVal = numStr;
  } else {
    if (currentDepositoVal.length < 8) {
      currentDepositoVal += numStr;
    }
  }
  updateDepositoDisplay();
}

function pressDepositoClear() {
  if (currentDepositoVal.length <= 1) {
    currentDepositoVal = "0";
  } else {
    currentDepositoVal = currentDepositoVal.slice(0, -1);
  }
  updateDepositoDisplay();
}

function addDepositoMonto(amount) {
  let current = parseInt(currentDepositoVal) || 0;
  current += amount;
  currentDepositoVal = current.toString();
  updateDepositoDisplay();
}

let pendingDepositoMonto = 0;

function confirmarDepositoCaja() {
  const monto = parseInt(currentDepositoVal) || 0;
  if (monto <= 0) {
    showCustomToast("⚠️ Por favor ingresa un monto mayor a $0.");
    return;
  }

  pendingDepositoMonto = monto;
  closeModal('modal-deposito-caja');

  const titleEl = document.getElementById('deposito-motivo-title');
  if (titleEl) {
    titleEl.textContent = `Realizar depósito por $${monto.toLocaleString('es-CL')}`;
  }

  const inputEl = document.getElementById('deposito-motivo-input');
  if (inputEl) {
    inputEl.value = "";
  }

  openModal('modal-deposito-motivo');
}

function pressDepositoMotivoKey(key) {
  const input = document.getElementById('deposito-motivo-input');
  if (!input) return;
  if (key === 'BACKSPACE') {
    input.value = input.value.slice(0, -1);
  } else if (key === 'SPACE') {
    input.value += ' ';
  } else {
    input.value += key;
  }
}

function finalizarDepositoMotivo() {
  const monto = pendingDepositoMonto || 0;
  if (monto <= 0) {
    closeModal('modal-deposito-motivo');
    return;
  }

  const inputEl = document.getElementById('deposito-motivo-input');
  const motivoText = inputEl && inputEl.value.trim() ? inputEl.value.trim().toUpperCase() : "INGRESO DE DINERO A CAJA";

  const now = new Date();
  const dateStr = `${String(now.getDate()).padStart(2, '0')}-${String(now.getMonth()+1).padStart(2, '0')}-${now.getFullYear()} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;

  cajaMovimientos.unshift({ type: 'DEPOSITO', monto: monto, desc: `DEPÓSITO EN CAJA - ${motivoText}`, date: dateStr, user: currentUserName || 'Sheyla' });
  localStorage.setItem('rm_caja_movimientos', JSON.stringify(cajaMovimientos));
  syncCloudCaja({ type: 'DEPOSITO', monto: monto, motivo: motivoText, user: currentUserName || 'Sheyla' });
  renderCartola();
  
  // Abrir el cajón de billetes de forma automática
  kickCashDrawer();

  closeModal('modal-deposito-motivo');
  updateControlTotals();
  showCustomToast(`💵 Depósito de $${monto.toLocaleString('es-CL')} registrado. Motivo: ${motivoText}`);
}

// --- TECLADO TÁCTIL QWERTY EN PANTALLA ---
let currentTouchInputId = null;

function openTouchKeyboard(targetInputId, labelText) {
  currentTouchInputId = targetInputId;
  const inputEl = document.getElementById(targetInputId);
  const val = inputEl ? inputEl.value : '';

  const labelEl = document.getElementById('touch-kb-label');
  if (labelEl) labelEl.textContent = labelText || 'Texto:';

  const displayEl = document.getElementById('touch-kb-display');
  if (displayEl) displayEl.textContent = val;

  openModal('modal-touch-keyboard');
}

function touchKbKey(key) {
  const displayEl = document.getElementById('touch-kb-display');
  if (!displayEl) return;

  let currentText = displayEl.textContent || '';

  if (key === 'back') {
    currentText = currentText.slice(0, -1);
  } else if (key === 'space') {
    currentText += ' ';
  } else {
    currentText += key;
  }

  displayEl.textContent = currentText;
}

function acceptTouchKb() {
  if (!currentTouchInputId) {
    closeModal('modal-touch-keyboard');
    return;
  }

  const inputEl = document.getElementById(currentTouchInputId);
  const displayEl = document.getElementById('touch-kb-display');

  if (inputEl && displayEl) {
    inputEl.value = displayEl.textContent || '';
  }

  closeModal('modal-touch-keyboard');
}

// --- TECLADO NUMÉRICO TÁCTIL EN PANTALLA (VALOR NORMAL, COSTO, STOCK, MAYORISTA) ---
let currentTouchNumInputId = null;
let isFirstTouchNumInModal = true;

function openTouchNumKeyboard(targetInputId, labelText) {
  currentTouchNumInputId = targetInputId;
  isFirstTouchNumInModal = true;
  
  const inputEl = document.getElementById(targetInputId);
  const val = inputEl ? inputEl.value : '0';

  const labelEl = document.getElementById('touch-num-kb-label');
  if (labelEl) labelEl.textContent = labelText || 'Ingrese Valor';

  const displayEl = document.getElementById('touch-num-kb-display');
  if (displayEl) displayEl.textContent = val || '0';

  openModal('modal-touch-num-keypad');
}

function touchNumKbKey(key) {
  const displayEl = document.getElementById('touch-num-kb-display');
  if (!displayEl) return;

  let currentText = displayEl.textContent || '0';

  if (key === 'back') {
    currentText = currentText.slice(0, -1);
    if (currentText === '') currentText = '0';
    isFirstTouchNumInModal = false;
  } else {
    if (isFirstTouchNumInModal) {
      currentText = key;
      isFirstTouchNumInModal = false;
    } else {
      if (currentText === '0') currentText = '';
      if (currentText.length < 10) {
        currentText += key;
      }
    }
  }

  displayEl.textContent = currentText;
}

function acceptTouchNumKb() {
  if (!currentTouchNumInputId) {
    closeModal('modal-touch-num-keypad');
    return;
  }

  const inputEl = document.getElementById(currentTouchNumInputId);
  const displayEl = document.getElementById('touch-num-kb-display');

  if (inputEl && displayEl) {
    inputEl.value = displayEl.textContent || '0';
  }

  closeModal('modal-touch-num-keypad');
}

// --- CREAR UN PRODUCTO (VISTA PANTALLA COMPLETA) ---
function openCreateProdView() {
  const inputEl = document.getElementById('create-prod-name-input');
  if (inputEl) inputEl.value = '';
  showView('create-prod-view');
}

function createProdKey(key) {
  const inputEl = document.getElementById('create-prod-name-input');
  if (!inputEl) return;

  let currentText = inputEl.value || '';

  if (key === 'back') {
    currentText = currentText.slice(0, -1);
  } else if (key === 'space') {
    currentText += ' ';
  } else {
    currentText += key;
  }

  inputEl.value = currentText;
}

async function submitCreatedProduct() {
  const inputEl = document.getElementById('create-prod-name-input');
  if (!inputEl) return;

  const name = inputEl.value.trim().toUpperCase();
  if (!name) {
    alert('Por favor escriba el nombre del producto o servicio usando el teclado en pantalla.');
    return;
  }

  const newId = productsDB.length > 0 ? Math.max(...productsDB.map(p => p.id)) + 1 : 1;
  const newCode = "ENV:. SYS::" + (236300 + newId);
  
  const now = new Date();
  const dateStr = `${String(now.getDate()).padStart(2, '0')}-${String(now.getMonth()+1).padStart(2, '0')}-${now.getFullYear()} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
  
  const newProdObj = {
    id: newId,
    code: newCode,
    group: "NA",
    area: "NUEVO",
    name: name,
    cat: "accesorios",
    price: 0,
    stock: 0,
    min: 2,
    createdAt: dateStr,
    // Asignar local y cajera de inmediato para evitar que se filtre y desaparezca
    local: typeof currentUserLocal !== 'undefined' ? currentUserLocal : "SANTIAGO",
    user: typeof currentUserName !== 'undefined' ? currentUserName : "Sheyla"
  };

  productsDB.push(newProdObj);
  localStorage.setItem('rm_products_db', JSON.stringify(productsDB));
  
  // Esperar a que la base de datos asigne el ID correcto y actualice la referencia
  await syncCloudProduct(newProdObj, true);
  registrarAuditoria(newProdObj.id, newProdObj.name, "CREAR_RAPIDO", `Producto creado rápidamente con stock: ${newProdObj.stock} y precio: ${newProdObj.price.toLocaleString('es-CL')}`);

  // Abrir la ficha con el ID definitivo (asignado en la nube)
  window._isCreatingNewProd = true;
  window._newDraftProdId = newProdObj.id;
  openFichaView(newProdObj.id);
  
  // Limpiar input
  inputEl.value = '';
}

// --- EMITIR BOLETA ELECTRÓNICA (CLON EXACTO PUNTOMAX) ---
let boletasHistoryDB = [];

function boletaKey(key) {
  const inputEl = document.getElementById('boleta-input-amount');
  if (!inputEl) return;

  let currentVal = inputEl.value || '';

  if (key === 'back') {
    currentVal = currentVal.slice(0, -1);
  } else {
    currentVal += key;
  }

  // Quitar ceros a la izquierda innecesarios pero permitir escribir
  if (currentVal.length > 1 && currentVal.startsWith('0') && currentVal[1] !== '0') {
    currentVal = currentVal.replace(/^0+/, '');
  }

  inputEl.value = currentVal;
}

function emitirBoletaElectronica() {
  const inputEl = document.getElementById('boleta-input-amount');
  if (!inputEl) return;

  const totalStr = inputEl.value.trim();
  const totalVal = parseInt(totalStr) || 0;

  if (totalVal <= 0) {
    alert('Por favor ingrese un monto válido para emitir la Boleta Electrónica.');
    return;
  }

  const now = new Date();
  const dateStr = `${String(now.getDate()).padStart(2, '0')}-${String(now.getMonth()+1).padStart(2, '0')}-${now.getFullYear()} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  
  const numBoleta = boletasHistoryDB.length + 1250;
  const netoVal = Math.round(totalVal / 1.19);
  const ivaVal = totalVal - netoVal;

  boletasHistoryDB.push({
    fecha: dateStr,
    comercio: "SOCIEDAD BARTOLO Y...",
    documento: "Boleta Electrónica",
    numero: numBoleta,
    neto: netoVal,
    iva: ivaVal,
    total: totalVal
  });

  renderBoletasHistory();
  inputEl.value = '';

  alert(`¡Boleta Electrónica N° ${numBoleta} emitida exitosamente por un total de $${totalVal.toLocaleString('es-CL')}!`);
}

function renderBoletasHistory() {
  const tbody = document.getElementById('boletas-table-body');
  if (!tbody) return;

  tbody.innerHTML = '';

  boletasHistoryDB.slice().reverse().forEach(bol => {
    const tr = document.createElement('tr');
    tr.style.borderBottom = "1px solid #F1F5F9";
    tr.style.color = "#1E293B";
    tr.innerHTML = `
      <td style="padding: 12px 8px; font-weight: bold; color: #475569;">${escHtml(bol.fecha)}</td>
      <td style="padding: 12px 8px; font-weight: bold;">${escHtml(bol.comercio)}</td>
      <td style="padding: 12px 8px; color: #0284C7; font-weight: bold;">${escHtml(bol.documento)}</td>
      <td style="padding: 12px 8px; font-weight: bold; color: #0F172A;">N° ${escHtml(bol.numero)}</td>
      <td style="padding: 12px 8px; text-align: right; color: #64748B;">$${bol.neto.toLocaleString('es-CL')}</td>
      <td style="padding: 12px 8px; text-align: right; color: #64748B;">$${bol.iva.toLocaleString('es-CL')}</td>
      <td style="padding: 12px 8px; text-align: right; font-weight: bold; color: #16A34A; font-size: 16px;">$${bol.total.toLocaleString('es-CL')}</td>
    `;
    tbody.appendChild(tr);
  });
}

// --- SISTEMA DE AUTORIZACIÓN POR CLAVE (MAESTRO INTOCABLE VS ADMIN TIENDA) ---
let pendingAdminAuthCallback = null;
let pendingMasterAuthCallback = null;
let pendingStrictMasterCallback = null;

function requestAdminAuth(callback, actionText) {
  // Administrador de Tienda o Maestro pueden autorizar (ej. Anular Boletas)
  if (currentUserRole === 'admin' || currentUserRole === 'maestro' || currentUserName === 'Edwin') {
    callback();
    return;
  }
  
  pendingAdminAuthCallback = callback;
  pendingMasterAuthCallback = null;
  pendingStrictMasterCallback = null;
  
  const textEl = document.getElementById('admin-auth-action-text');
  if (textEl) textEl.textContent = actionText || 'Autorización de Administrador requerida';
  
  const pinInput = document.getElementById('admin-auth-pin-input');
  if (pinInput) pinInput.value = '';
  
  openModal('modal-admin-auth');
}

function requestMasterAuth(callback, actionText) {
  // Pedir Clave de Inventario o PIN de Administrador (Crear, Editar precios, sumar stock)
  pendingMasterAuthCallback = callback;
  pendingStrictMasterCallback = null;
  pendingAdminAuthCallback = null;
  
  const textEl = document.getElementById('admin-auth-action-text');
  if (textEl) textEl.textContent = actionText ? `${actionText} (CLAVE DE AUTORIZACIÓN)` : 'Autorización de Inventario requerida';
  
  const pinInput = document.getElementById('admin-auth-pin-input');
  if (pinInput) pinInput.value = '';
  
  openModal('modal-admin-auth');
}

function requestStrictMasterOnlyAuth(callback, actionText) {
  // EXCLUSIVO CLAVE MAESTRA DEL DUEÑO (Eliminar Producto o Reducir/Descontar Stock Manualmente)
  pendingStrictMasterCallback = callback;
  pendingMasterAuthCallback = null;
  pendingAdminAuthCallback = null;
  
  const textEl = document.getElementById('admin-auth-action-text');
  if (textEl) textEl.textContent = actionText ? `${actionText} 🔒 (SOLO CLAVE MAESTRA DEL DUEÑO)` : 'Autorización Exclusiva del Dueño';
  
  const pinInput = document.getElementById('admin-auth-pin-input');
  if (pinInput) pinInput.value = '';
  
  openModal('modal-admin-auth');
}

function adminAuthKey(key) {
  const pinInput = document.getElementById('admin-auth-pin-input');
  if (!pinInput) return;
  
  if (key === 'clear') {
    pinInput.value = '';
  } else if (pinInput.value.length < 8) {
    pinInput.value += key;
  }
}

function submitAdminAuthPin() {
  const pinInput = document.getElementById('admin-auth-pin-input');
  const pin = pinInput ? String(pinInput.value).trim() : '';
  
  if (!pin) {
    alert('⚠️ Por favor ingrese la clave de autorización.');
    return;
  }
  
  const masterPin = String(systemCloudConfig.pin_maestro || '').trim();

  // 1. SOLICITUD ESTRICTA DE CLAVE MAESTRA (Eliminar Producto o Descontar Stock a Mano)
  if (pendingStrictMasterCallback) {
    const isMaster = (masterPin !== '' && pin === masterPin);
    if (isMaster) {
      closeModal('modal-admin-auth');
      const cb = pendingStrictMasterCallback;
      pendingStrictMasterCallback = null;
      cb();
    } else {
      alert('🔒 ACCESO EXCLUSIVO DEL SUPER ADMIN:\n• Esta acción (eliminar producto o reducir stock) requiere OBLIGATORIAMENTE la Clave Maestra configurada en el Panel Super Admin.\n• Las claves de cajeras/vendedores NO tienen autorización para eliminar ni descontar mercadería.');
      if (pinInput) pinInput.value = '';
    }
    return;
  }

  // 2. SOLICITUD DE AUTORIZACIÓN DE INVENTARIO (Guardar, Crear o Modificar datos normales)
  if (pendingMasterAuthCallback) {
    const isMaster = (masterPin !== '' && pin === masterPin);
    const isAuthorizedUser = usersDB.some(u => {
      if (String(u.role || '').toLowerCase() === 'tecnico') return false;
      const uPin = String(u.pin || '').trim();
      const uClaveInv = String(u.clave_movil_inventario || u.clave_apk || '').trim();
      return (pin === uPin || (uClaveInv !== '' && pin === uClaveInv));
    });

    if (isMaster || isAuthorizedUser) {
      closeModal('modal-admin-auth');
      if (pendingMasterAuthCallback) {
        const cb = pendingMasterAuthCallback;
        pendingMasterAuthCallback = null;
        cb();
      }
    } else {
      alert('❌ ACCESO DENEGADO:\n• La clave ingresada es incorrecta.');
      if (pinInput) pinInput.value = '';
    }
    return;
  }

  // 3. SOLICITUD DE ADMINISTRADOR DE TIENDA O MAESTRO (Anular Boletas / Devoluciones)
  const isAdmin = ((masterPin !== '' && pin === masterPin) || usersDB.some(u => {
    const role = String(u.role || '').toLowerCase();
    if (role === 'tecnico') return false;
    const uPin = String(u.pin || '').trim();
    const uClaveInv = String(u.clave_movil_inventario || u.clave_apk || '').trim();
    return (pin === uPin || (uClaveInv !== '' && pin === uClaveInv)) && (role === 'admin' || role === 'maestro' || u.name === 'Edwin');
  }));
  
  if (isAdmin) {
    closeModal('modal-admin-auth');
    if (pendingAdminAuthCallback) {
      const cb = pendingAdminAuthCallback;
      pendingAdminAuthCallback = null;
      cb();
    }
  } else {
    alert('❌ ACCESO DENEGADO: Clave incorrecta o sin permisos para autorizar esta acción.');
    if (pinInput) pinInput.value = '';
  }
}

// --- CONEXIÓN DIRECTA A VISOR DE CLIENTE (POLE DISPLAY VFD/LED COM) ---
let serialPort = null;
let serialWriter = null;

async function saveAndConnectVisor() {
  closeModal('modal-visor-config');
  await connectCustomerDisplay();
}

async function connectCustomerDisplay() {
  try {
    if (!navigator.serial) {
      alert("⚠️ Tu navegador no soporta la conexión directa a dispositivos seriales (Web Serial API). Use Google Chrome o Microsoft Edge.");
      return;
    }
    const baudSelect = document.getElementById('visor-baudrate');
    const selectedBaud = baudSelect ? parseInt(baudSelect.value) : 2400;

    const protoSelect = document.getElementById('visor-protocol');
    const selectedProto = protoSelect ? protoSelect.value : 'CD5220';

    // Cerrar conexión anterior si existe
    if (serialPort) {
      try {
        if (serialWriter) {
          serialWriter.releaseLock();
          serialWriter = null;
        }
        await serialPort.close();
      } catch (err) {
        console.warn("Error al cerrar puerto anterior:", err);
      }
    }

    serialPort = await navigator.serial.requestPort();
    await serialPort.open({ baudRate: selectedBaud });
    serialWriter = serialPort.writable.getWriter();
    
    localStorage.setItem('rm_visor_baudrate', selectedBaud);
    localStorage.setItem('rm_visor_protocol', selectedProto);
    showCustomToast(`✅ Visor conectado a ${selectedBaud} bps (Prot: ${selectedProto}).`);
    
    await updateCustomerDisplay(0);
  } catch (err) {
    console.error("Error al conectar visor:", err);
    alert("Error al conectar visor: " + err.message);
  }
}

async function writeToDisplay(text) {
  if (!serialWriter) return;
  try {
    const encoder = new TextEncoder();
    const data = encoder.encode(text);
    await serialWriter.write(data);
  } catch (err) {
    console.error("Error al escribir en visor:", err);
  }
}

async function updateCustomerDisplay(value) {
  if (!serialWriter) return;
  try {
    const protoSelect = document.getElementById('visor-protocol');
    const protocol = protoSelect ? protoSelect.value : 'CD5220';

    // 1. Limpiar caracteres no numéricos excepto el punto decimal
    let cleanVal = String(value || 0).replace(/[^0-9.]/g, '');
    if (!cleanVal || cleanVal === "0") {
      cleanVal = "0.00"; // La mayoría de los visores de 7 segmentos muestran 0.00 al iniciar
    }

    // 2. Alinear a la derecha rellenando con espacios hasta 8 caracteres
    const paddedVal = cleanVal.padStart(8, ' ');
    
    const encoder = new TextEncoder();
    
    if (protocol === 'DSP800') {
      // Formato DSP800: STX (0x02) + 'd' (0x64) + [8 bytes] + ETX (0x03)
      const data = new Uint8Array(11);
      data[0] = 0x02; // STX
      data[1] = 0x64; // 'd' (Comando para mostrar número)
      const textBytes = encoder.encode(paddedVal);
      for (let i = 0; i < 8; i++) {
        data[2 + i] = textBytes[i] || 0x20; // usar espacio 0x20 de relleno
      }
      data[10] = 0x03; // ETX
      await serialWriter.write(data);

      // Opcional: Mandar estado "Total" ('3') o "Cobrar" ('2')
      const statusData = new Uint8Array(4);
      statusData[0] = 0x02; // STX
      statusData[1] = 0x73; // 's' (Comando para estado/luces)
      statusData[2] = value === 0 ? 0x30 : 0x33; // '0' (apagar) o '3' (Total)
      statusData[3] = 0x03; // ETX
      await serialWriter.write(statusData);

    } else if (protocol === 'CD5220') {
      // CD5220: ESC @ (0x1B, 0x40) para inicializar, luego ESC Q A (0x1B, 0x51, 0x41) + texto + \r
      const cmd = `\x1B\x40\x1B\x51\x41${paddedVal}\r`;
      await serialWriter.write(encoder.encode(cmd));

    } else {
      // RAW / ASCII: Limpiar con Form Feed (\x0C), el valor rellenado y retorno de carro (\r)
      const cmd = `\x0C${paddedVal}\r`;
      await serialWriter.write(encoder.encode(cmd));
    }
  } catch (err) {
    console.error("Error al actualizar visor serial:", err);
  }
}

// --- FLUJO INTERACTIVO DE IMPRESIÓN ---
function triggerPrintFlow() {
  const loader = document.getElementById('modal-printing-loader');
  if (loader) {
    loader.style.display = 'flex';
  }

  // Pequeño retardo para dar tiempo a renderizar la animación antes del bloqueo de window.print()
  setTimeout(() => {
    window.print();
    
    // Ocultar modal de animación
    if (loader) {
      loader.style.display = 'none';
    }
    
    // Cerrar automáticamente el modal del voucher para volver a la pantalla anterior
    closeModal('modal-receipt');
  }, 350);
}

// --- RESPALDO MANUAL DE SEGURIDAD (DESCARGAR COPIA COMPLETA DE BASE DE DATOS LOCAL) ---
function downloadSystemBackup() {
  try {
    const backupData = {
      empresa: systemCloudConfig.empresa_nombre || "REVOLUTION MOVIL",
      fecha_respaldo: new Date().toLocaleString('es-CL'),
      productos: productsDB,
      ventas: salesHistory,
      caja_movimientos: cajaMovimientos,
      configuracion: systemCloudConfig
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupData, null, 2));
    const downloadAnchor = document.createElement('a');
    
    const now = new Date();
    const dateStamp = `${now.getFullYear()}_${String(now.getMonth()+1).padStart(2,'0')}_${String(now.getDate()).padStart(2,'0')}`;
    const filename = `RESPALDO_POS_REVOLUTION_${dateStamp}.json`;
    
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", filename);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    
    showCustomToast("💾 Respaldo descargado con éxito. Guárdalo en tu Escritorio.");
  } catch (err) {
    console.error("Error al descargar respaldo:", err);
    alert("No se pudo descargar el respaldo: " + err.message);
  }
}

// --- APERTURA SILENCIOSA DEL CAJÓN MONEDERO (ENVIAR MINI-IMPRESIÓN EN BLANCO / WEBVIEW2) ---
function kickCashDrawer() {
  try {
    // 1. Si estamos dentro del ejecutable nativo (WebView2), usar la API nativa de C# para no parpadear
    if (window.chrome && window.chrome.webview && typeof window.chrome.webview.postMessage === 'function') {
      window.chrome.webview.postMessage("kick_drawer");
      console.log("🖥️ Señal nativa WebView2 enviada para abrir cajón.");
      return;
    }

    // 2. Fallback si estamos en Chrome estándar (Modo Kiosco silencioso en blanco)
    document.body.classList.add('print-blank');
    window.print();
    document.body.classList.remove('print-blank');
    
    console.log("🖨️ Señal de impresión en blanco de Chrome enviada para abrir cajón.");
  } catch (err) {
    console.error("Error al enviar señal de apertura de cajón:", err);
  }
}

// Sincronización manual con animación de carga en botones
async function syncPosCloudManual() {
  const syncBtnMenu = document.getElementById("btn-menu-sync");
  const syncBtnPos = document.getElementById("btn-sync-pos");
  
  const originalHtmlMenu = syncBtnMenu ? syncBtnMenu.innerHTML : "";
  const originalHtmlPos = syncBtnPos ? syncBtnPos.innerHTML : "";
  
  const loadingHtml = `<i class="fa-solid fa-rotate fa-spin"></i> Sincronizando...`;
  if (syncBtnMenu) syncBtnMenu.innerHTML = loadingHtml;
  if (syncBtnPos) syncBtnPos.innerHTML = loadingHtml;
  
  try {
    await initCloudSync();
    
    if (syncBtnMenu) syncBtnMenu.innerHTML = `<i class="fa-solid fa-rotate"></i> Sincronizado`;
    if (syncBtnPos) syncBtnPos.innerHTML = `<i class="fa-solid fa-rotate"></i> Sincronizado`;
    
    showCustomToast("✅ Datos actualizados con la nube correctamente.");
    
    setTimeout(() => {
      if (syncBtnMenu) syncBtnMenu.innerHTML = originalHtmlMenu;
      if (syncBtnPos) syncBtnPos.innerHTML = originalHtmlPos;
    }, 2000);
  } catch (err) {
    if (syncBtnMenu) syncBtnMenu.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i> Error`;
    if (syncBtnPos) syncBtnPos.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i> Error`;
    showCustomToast("❌ Error de red al intentar sincronizar.");
    setTimeout(() => {
      if (syncBtnMenu) syncBtnMenu.innerHTML = originalHtmlMenu;
      if (syncBtnPos) syncBtnPos.innerHTML = originalHtmlPos;
    }, 3000);
  }
}

// El sistema de sincronización por polleo ha sido desactivado en favor de las actualizaciones instantáneas en tiempo real nativas de Supabase.


// --- REPORTE DETALLADO DE VENTAS POR PRODUCTO Y MEDIOS DE PAGO ---
let aggregatedProductSalesGlobal = [];
let aggregatedPaymentsGlobal = { efectivo: 0, tarjeta: 0, transf: 0, total: 0 };
let currentReportDateGlobal = "";

function showProductSalesReport() {
  const daySelect = document.getElementById('history-day-select');
  const monthSelect = document.getElementById('history-month-select');
  const yearSelect = document.getElementById('history-year-select');

  const selectedDay = daySelect ? daySelect.value : '';
  const selectedMonth = monthSelect ? monthSelect.value : '';
  const selectedYear = yearSelect ? yearSelect.value : '';

  // 1. Filtrar las ventas válidas (no anuladas) para la fecha y el local actual
  const filtered = salesHistory.filter((sale) => {
    if (sale.status === 'ANULADO') return false;
    if (!isEventInCurrentLocal(sale.user)) return false;
    const saleDate = sale.date || '';
    const dateOnly = saleDate.split(' ')[0];
    const parts = dateOnly.split('-');
    if (parts.length === 3) {
      let dayStr = '', monthStr = '', yearStr = '';
      if (parts[0].length === 4) {
        yearStr = parts[0]; monthStr = parts[1]; dayStr = parts[2];
      } else {
        dayStr = parts[0]; monthStr = parts[1]; yearStr = parts[2];
      }
      if (selectedDay && dayStr !== selectedDay) return false;
      if (selectedMonth && monthStr !== selectedMonth) return false;
      if (selectedYear && yearStr !== selectedYear) return false;
    }
    return true;
  });

  // 2. Agrupar productos y sumar pagos
  let productTotals = {};
  let sumEfectivo = 0;
  let sumTarjeta = 0;
  let sumTransf = 0;
  let sumTotal = 0;

  filtered.forEach(sale => {
    sumTotal += (sale.total || 0);
    const payType = (sale.pay || '').toUpperCase();
    if (payType.includes('EFECTIVO')) sumEfectivo += sale.total;
    else if (payType.includes('TARJETA') || payType.includes('DÉBITO') || payType.includes('CRÉDITO')) sumTarjeta += sale.total;
    else if (payType.includes('TRANSF')) sumTransf += sale.total;

    if (sale.items && Array.isArray(sale.items)) {
      sale.items.forEach(item => {
        const name = (item.name || 'OTROS / VENTA RAPIDA').toUpperCase();
        const code = item.code || 'N/A';
        const qty = parseInt(item.qty) || 1;
        const price = parseInt(item.price) || 0;
        const subtotal = qty * price;

        if (!productTotals[name]) {
          productTotals[name] = { qty: 0, total: 0, code: code };
        }
        productTotals[name].qty += qty;
        productTotals[name].total += subtotal;
      });
    }
  });

  // Convertir a array para guardarlo global y renderizar
  aggregatedProductSalesGlobal = Object.keys(productTotals).map(name => ({
    name: name,
    code: productTotals[name].code,
    qty: productTotals[name].qty,
    total: productTotals[name].total
  })).sort((a, b) => b.qty - a.qty);

  aggregatedPaymentsGlobal = {
    efectivo: sumEfectivo,
    tarjeta: sumTarjeta,
    transf: sumTransf,
    total: sumTotal
  };

  currentReportDateGlobal = `${selectedDay || 'TODO'}-${selectedMonth || 'TODO'}-${selectedYear || String(new Date().getFullYear())}`;

  // 3. Renderizar la tabla del reporte
  const tbody = document.getElementById('prod-rep-table-body');
  if (tbody) {
    tbody.innerHTML = "";
    if (aggregatedProductSalesGlobal.length === 0) {
      tbody.innerHTML = `<tr><td colspan="4" style="text-align: center; padding: 20px; color: #64748B; font-weight: bold;">No hay ventas registradas para este filtro de fecha.</td></tr>`;
    } else {
      aggregatedProductSalesGlobal.forEach(p => {
        const tr = document.createElement('tr');
        tr.style.borderBottom = "1px solid #E2E8F0";
        tr.innerHTML = `
          <td style="padding: 10px 8px; font-weight: bold; color: #64748B;">${escHtml(p.code)}</td>
          <td style="padding: 10px 8px; font-weight: bold; color: #1E293B;">${escHtml(p.name)}</td>
          <td style="padding: 10px 8px; text-align: center; font-weight: bold; color: #FF6600; font-size: 16px;">${p.qty}</td>
          <td style="padding: 10px 8px; text-align: right; font-weight: 900; color: #1F2937;">$${p.total.toLocaleString('es-CL')}</td>
        `;
        tbody.appendChild(tr);
      });
    }
  }

  // 4. Llenar labels y mostrar modal
  const dateEl = document.getElementById('prod-rep-date');
  if (dateEl) dateEl.textContent = `Fecha Filtro: ${currentReportDateGlobal}`;

  const localEl = document.getElementById('prod-rep-local');
  if (localEl) localEl.textContent = currentUserLocal || "SANTIAGO";

  const efEl = document.getElementById('prod-rep-efectivo');
  if (efEl) efEl.textContent = `$${sumEfectivo.toLocaleString('es-CL')}`;

  const tarEl = document.getElementById('prod-rep-tarjeta');
  if (tarEl) tarEl.textContent = `$${sumTarjeta.toLocaleString('es-CL')}`;

  const trEl = document.getElementById('prod-rep-transf');
  if (trEl) trEl.textContent = `$${sumTransf.toLocaleString('es-CL')}`;

  const totEl = document.getElementById('prod-rep-total-gen');
  if (totEl) totEl.textContent = `$${sumTotal.toLocaleString('es-CL')}`;

  openModal('modal-product-sales-report');
}

function exportProductSalesReportToCSV() {
  if (aggregatedProductSalesGlobal.length === 0) {
    alert("⚠️ No hay datos para exportar.");
    return;
  }

  let csvContent = '\uFEFF';
  csvContent += `REPORTE DE VENTAS POR PRODUCTO;Fecha: ${currentReportDateGlobal};Local: ${currentUserLocal || 'SANTIAGO'}\n\n`;
  csvContent += 'Código;Nombre Producto;Cantidad Vendida;Total Recaudado ($)\n';

  aggregatedProductSalesGlobal.forEach(p => {
    csvContent += `${p.code};${p.name};${p.qty};${p.total}\n`;
  });

  csvContent += `\nRESUMEN DE MEDIOS DE PAGO\n`;
  csvContent += `Efectivo:;$${aggregatedPaymentsGlobal.efectivo.toLocaleString('es-CL')}\n`;
  csvContent += `Tarjeta / Débito:;$${aggregatedPaymentsGlobal.tarjeta.toLocaleString('es-CL')}\n`;
  csvContent += `Transferencia:;$${aggregatedPaymentsGlobal.transf.toLocaleString('es-CL')}\n`;
  csvContent += `TOTAL GENERAL:;$${aggregatedPaymentsGlobal.total.toLocaleString('es-CL')}\n`;

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `Reporte_Ventas_Por_Producto_${currentReportDateGlobal.replace(/[^a-zA-Z0-9_-]/g, '_')}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function openProductImageModal(name, url) {
  const titleEl = document.getElementById('modal-view-image-title');
  const imgEl = document.getElementById('modal-view-image-img');
  
  if (titleEl) titleEl.textContent = name;
  if (imgEl) imgEl.src = url;
  
  openModal('modal-view-image');
}

/* ==========================================================================
   🔫 LECTOR DE CÓDIGOS DE BARRA AUTOMÁTICO (PISTOLA USB / BLUETOOTH)
   Detección global: escanea en cualquier pantalla sin clics y agrega a la cesta
   ========================================================================== */
let _barcodeBuffer = "";
let _barcodeLastTime = 0;
let _barcodeFastKeyCount = 0;

function playPosBeep(type = 'success') {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'success') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1400, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1900, ctx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.08);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.08);
    } else {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(450, ctx.currentTime);
      osc.frequency.setValueAtTime(300, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.2);
    }
  } catch (e) {}
}

function processScannedBarcode(rawBarcode) {
  const scanned = rawBarcode.trim();
  if (!scanned) return;

  console.log("🔫 Pistola escaneó código:", scanned);

  // Si el modal de escáner interactivo de código de barras está abierto
  const scannerModal = document.getElementById('modal-pos-barcode-scanner');
  if (scannerModal && scannerModal.style.display === 'flex') {
    const cb = _posScannerCallback;
    closePosBarcodeScannerModal();
    if (typeof cb === 'function') {
      cb(scanned);
      return;
    }
  }

  // Obtener productos de la tienda activa
  const activeProds = typeof getActiveStoreProducts === 'function' ? getActiveStoreProducts() : productsDB;
  const scannedClean = scanned.toLowerCase();
  const scannedDigits = scanned.replace(/\D/g, '');

  // Buscar coincidencia exacta o flexible
  let match = activeProds.find(p => {
    if (!p) return false;
    const pCode = (p.code || '').trim().toLowerCase();
    const pCodeDigits = (p.code || '').replace(/\D/g, '');
    const pBar = (p.barcode || '').trim().toLowerCase();
    const pBarDigits = (p.barcode || '').replace(/\D/g, '');
    const pId = p.id ? p.id.toString() : '';

    if (pCode && (pCode === scannedClean || pCodeDigits === scannedDigits)) return true;
    if (pBar && (pBar === scannedClean || pBarDigits === scannedDigits)) return true;
    if (pId === scannedClean) return true;
    
    // Soporte para códigos EAN-13 vs 12 dígitos
    if (scannedDigits.length >= 6 && pCodeDigits.length >= 6) {
      if (scannedDigits.includes(pCodeDigits) || pCodeDigits.includes(scannedDigits)) return true;
    }
    if (scannedDigits.length >= 6 && pBarDigits.length >= 6) {
      if (scannedDigits.includes(pBarDigits) || pBarDigits.includes(scannedDigits)) return true;
    }
    return false;
  });

  // Si no se encontró en la sucursal activa, no agregar productos de otro local
  if (!match) {
    playPosBeep('error');
    showCustomToast(`⚠️ Producto no encontrado en ${currentUserLocal || 'su sucursal'} [Código: ${scanned}]`);
    return;
  }

  if (match) {
    // Agregar directamente a la cesta
    quickAdd(match.id);
    playPosBeep('success');

    // Efecto visual flash verde en la cesta
    const cartBox = document.getElementById('active-ticket-area') || document.getElementById('empty-ticket-msg');
    if (cartBox && cartBox.parentElement) {
      cartBox.parentElement.style.transition = 'box-shadow 0.15s ease';
      cartBox.parentElement.style.boxShadow = '0 0 30px rgba(34, 197, 94, 0.7)';
      setTimeout(() => {
        cartBox.parentElement.style.boxShadow = 'none';
      }, 350);
    }

    showCustomToast(`✅ ${match.name} ($${match.price.toLocaleString('es-CL')})`);

    // Limpiar inputs si la pistola escribió en ellos
    const posInput = document.getElementById('pos-input-text');
    if (posInput) posInput.value = '';
    const codeInput = document.getElementById('pos-input-code');
    if (codeInput) codeInput.value = '';
  } else {
    playPosBeep('error');
    showCustomToast(`⚠️ Producto no encontrado [Código: ${scanned}]`);
  }
}

// Listener Global de Teclado / Pistola Escáner
window.addEventListener('keydown', function(e) {
  const now = Date.now();
  const timeDiff = now - _barcodeLastTime;
  _barcodeLastTime = now;

  // Si pasaron más de 120ms entre teclas, no es pistola escáner (reiniciar buffer)
  if (timeDiff > 120) {
    _barcodeBuffer = "";
    _barcodeFastKeyCount = 0;
  } else {
    _barcodeFastKeyCount++;
  }

  // Tecla Enter = Fin del escaneo de la pistola
  if (e.key === 'Enter') {
    if (_barcodeBuffer.length >= 3 && _barcodeFastKeyCount >= 2) {
      e.preventDefault();
      e.stopPropagation();
      const codeToProcess = _barcodeBuffer;
      _barcodeBuffer = "";
      _barcodeFastKeyCount = 0;
      processScannedBarcode(codeToProcess);
      return;
    }
    _barcodeBuffer = "";
    _barcodeFastKeyCount = 0;
    return;
  }

  // Acumular caracteres imprimibles
  if (e.key.length === 1 && !e.ctrlKey && !e.altKey && !e.metaKey) {
    _barcodeBuffer += e.key;
  }
}, true);

// ============================================================================
// v6.4: COLAS OFFLINE (VENTAS, ANULACIONES, CAJA), SEMÁFORO DE RED Y AUTO-UPDATE
// ============================================================================
const POS_CLIENT_VERSION = '6.4';
const PENDING_SALES_KEY = 'rm_pending_cloud_sales';
const PENDING_ANULACIONES_KEY = 'rm_pending_cloud_anulaciones';
const PENDING_CAJA_KEY = 'rm_pending_cloud_caja';
let isFlushingPendingSales = false;
let isFlushingPendingAnulaciones = false;
let isFlushingPendingCaja = false;
let pendingPosUpdateVersion = null;

function getPendingCajaQueue() {
  try {
    const parsed = JSON.parse(localStorage.getItem(PENDING_CAJA_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

function savePendingCajaQueue(queue) {
  try {
    localStorage.setItem(PENDING_CAJA_KEY, JSON.stringify(queue));
  } catch (e) {}
}

function enqueuePendingCaja(payload) {
  if (!payload) return;
  const key = (payload.type || '') + '|' + (payload.monto || 0) + '|' + (payload.motivo || '') + '|' + (payload.creado_en || '');
  const queue = getPendingCajaQueue();
  if (!queue.some(item => item && item.dedupKey === key)) {
    queue.push({ ...payload, dedupKey: key, queuedAt: Date.now() });
    savePendingCajaQueue(queue);
  }
  updateNetStatusBadge();
}

async function flushPendingCloudCaja() {
  if (isFlushingPendingCaja || !navigator.onLine || typeof supabaseClient === 'undefined') {
    updateNetStatusBadge();
    return;
  }
  const queue = getPendingCajaQueue();
  if (queue.length === 0) {
    updateNetStatusBadge();
    return;
  }
  isFlushingPendingCaja = true;
  try {
    const remaining = [];
    for (const item of queue) {
      try {
        const ok = await syncCloudCaja(item, true);
        if (!ok) remaining.push(item);
      } catch (e) {
        remaining.push(item);
      }
    }
    savePendingCajaQueue(remaining);
  } finally {
    isFlushingPendingCaja = false;
    updateNetStatusBadge();
  }
}

function getPendingSalesQueue() {
  try {
    const parsed = JSON.parse(localStorage.getItem(PENDING_SALES_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

function savePendingSalesQueue(queue) {
  try {
    localStorage.setItem(PENDING_SALES_KEY, JSON.stringify(queue));
  } catch (e) {}
}

function getPendingAnulacionesQueue() {
  try {
    const parsed = JSON.parse(localStorage.getItem(PENDING_ANULACIONES_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

function savePendingAnulacionesQueue(queue) {
  try {
    localStorage.setItem(PENDING_ANULACIONES_KEY, JSON.stringify(queue));
  } catch (e) {}
}

function enqueuePendingAnulacion(payload) {
  if (!payload || !payload.sale) return;
  const key = (payload.sale.folio || payload.sale.id || '') + '|' + (payload.status || '') + '|' + (payload.total ?? '');
  const queue = getPendingAnulacionesQueue();
  if (!queue.some(item => item && item.dedupKey === key)) {
    queue.push({ ...payload, dedupKey: key, queuedAt: Date.now() });
    savePendingAnulacionesQueue(queue);
  }
  updateNetStatusBadge();
}

function enqueuePendingSale(saleObj, skipCaja) {
  if (!saleObj || !saleObj.folio) return;
  const queue = getPendingSalesQueue();
  if (!queue.some(item => item && item.saleObj && item.saleObj.folio === saleObj.folio)) {
    queue.push({ saleObj: JSON.parse(JSON.stringify(saleObj)), skipCaja: !!skipCaja, queuedAt: Date.now() });
    savePendingSalesQueue(queue);
  }
  updateNetStatusBadge();
}

function updateNetStatusBadge() {
  let el = document.getElementById('rm-net-status');
  if (!el && document.body) {
    el = document.createElement('div');
    el.id = 'rm-net-status';
    el.className = 'no-print';
    el.style.cssText = 'position:fixed;bottom:8px;right:10px;z-index:9000;padding:5px 10px;border-radius:999px;font-size:11px;font-weight:700;font-family:inherit;box-shadow:0 2px 8px rgba(0,0,0,0.25);cursor:pointer;transition:opacity 0.2s;';
    el.onclick = () => {
      if (pendingPosUpdateVersion && (!Array.isArray(ticketCart) || ticketCart.length === 0)) {
        window.location.replace('index.html?v=' + encodeURIComponent(pendingPosUpdateVersion));
      } else {
        flushPendingCloudSales();
        flushPendingCloudAnulaciones();
        flushPendingCloudCaja();
      }
    };
    document.body.appendChild(el);
  }
  if (!el) return;
  const pendingCount = getPendingSalesQueue().length + getPendingAnulacionesQueue().length + getPendingCajaQueue().length;
  if (pendingPosUpdateVersion) {
    el.style.background = '#1D4ED8';
    el.style.color = '#FFFFFF';
    el.textContent = '🚀 Nueva versión v' + pendingPosUpdateVersion + ' (clic al terminar)';
  } else if (!navigator.onLine) {
    el.style.background = '#D97706';
    el.style.color = '#FFFFFF';
    el.textContent = pendingCount > 0 ? ('🟠 Sin internet • Pendientes: ' + pendingCount) : '🟠 Sin internet';
  } else if (pendingCount > 0) {
    el.style.background = '#0284C7';
    el.style.color = '#FFFFFF';
    el.textContent = '🔄 Sincronizando pendientes: ' + pendingCount;
  } else {
    el.style.background = '#065F46';
    el.style.color = '#ECFDF5';
    el.textContent = '🟢 Nube OK • v' + POS_CLIENT_VERSION;
  }
}

async function flushPendingCloudAnulaciones() {
  if (isFlushingPendingAnulaciones || !navigator.onLine || typeof supabaseClient === 'undefined') {
    updateNetStatusBadge();
    return;
  }
  const queue = getPendingAnulacionesQueue();
  if (queue.length === 0) {
    updateNetStatusBadge();
    return;
  }
  isFlushingPendingAnulaciones = true;
  try {
    const remaining = [];
    for (const item of queue) {
      try {
        const ok = await runSupabaseAnulacion(
          item.sale,
          item.returnedItems,
          item.status,
          item.total,
          item.originalTotal,
          item.type,
          true
        );
        if (!ok) remaining.push(item);
      } catch (e) {
        remaining.push(item);
      }
    }
    savePendingAnulacionesQueue(remaining);
  } finally {
    isFlushingPendingAnulaciones = false;
    updateNetStatusBadge();
  }
}

async function flushPendingCloudSales() {
  if (isFlushingPendingSales || !navigator.onLine || typeof supabaseClient === 'undefined') {
    updateNetStatusBadge();
    return;
  }
  const queue = getPendingSalesQueue();
  if (queue.length === 0) {
    updateNetStatusBadge();
    return;
  }
  isFlushingPendingSales = true;
  try {
    const remaining = [];
    for (const item of queue) {
      try {
        const folio = item && item.saleObj ? item.saleObj.folio : null;
        if (!folio) continue;
        const { data: existsRows, error: chkErr } = await supabaseClient
          .from('ventas')
          .select('id')
          .eq('folio', folio)
          .limit(1);
        if (chkErr) {
          remaining.push(item);
          continue;
        }
        if (Array.isArray(existsRows) && existsRows.length > 0) {
          continue; // Ya existe en Supabase, descartar sin duplicar
        }
        const ok = await syncCloudSale(item.saleObj, !!item.skipCaja, true);
        if (!ok) remaining.push(item);
      } catch (e) {
        remaining.push(item);
      }
    }
    savePendingSalesQueue(remaining);
  } finally {
    isFlushingPendingSales = false;
    updateNetStatusBadge();
  }
}

function maybeApplyPendingPosUpdate() {
  if (!pendingPosUpdateVersion) return;
  const hasCart = Array.isArray(ticketCart) && ticketCart.length > 0;
  const hasActiveModal = !!document.querySelector('.modal-overlay.active');
  if (!hasCart && !hasActiveModal) {
    window.location.replace('index.html?v=' + encodeURIComponent(pendingPosUpdateVersion));
  }
}

async function checkPosWebUpdate() {
  if (!navigator.onLine) return;
  try {
    const res = await fetch('version_pos.json?t=' + Date.now(), { cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json();
    if (data && data.version && String(data.version) !== POS_CLIENT_VERSION) {
      pendingPosUpdateVersion = String(data.version);
      updateNetStatusBadge();
      maybeApplyPendingPosUpdate();
    }
  } catch (e) {}
}

window.addEventListener('online', () => { updateNetStatusBadge(); flushPendingCloudSales(); flushPendingCloudAnulaciones(); flushPendingCloudCaja(); });
window.addEventListener('offline', () => { updateNetStatusBadge(); });
window.addEventListener('DOMContentLoaded', () => {
  updateNetStatusBadge();
  setTimeout(flushPendingCloudSales, 4000);
  setTimeout(flushPendingCloudAnulaciones, 5000);
  setTimeout(flushPendingCloudCaja, 6000);
  setTimeout(checkPosWebUpdate, 15000);
});
setInterval(() => { flushPendingCloudSales(); flushPendingCloudAnulaciones(); flushPendingCloudCaja(); }, 30000);
setInterval(checkPosWebUpdate, 180000);


