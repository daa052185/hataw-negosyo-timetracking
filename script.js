
"use strict";

/* ========================================
   HATAW NEGOSYO
   Free Time Tracking Tool
   Aquino Business Solutions
   ======================================== */

const STORAGE_KEY = "hatawNegosyo_v1";
const HOUR = 3600000;
const MINUTE = 60000;

const $ = id => document.getElementById(id);

const defaults = {
  employees: [],
  shifts: [],
  audit: [],
  activity: [],
  settings: {
    businessName: "My Business",
    currency: "USD",
    language: "en",
    weeklyLimit: 40,
    dailyLimit: 0,
    multiplier: 1.5,
    weekStart: 1
  }
};

let state = structuredClone(defaults);
let reportRows = [];
let toastTimer;

/* LANGUAGE DICTIONARY */

const translations = {
  workspace: ["WORKSPACE", "WORKSPACE", "ESPACIO DE TRABAJO", "工作区"],
  dashboard: ["Dashboard", "Dashboard", "Panel", "仪表板"],
  timeClock: ["Time Clock", "Orasan ng Trabaho", "Reloj Laboral", "考勤打卡"],
  employees: ["Employees", "Mga Empleyado", "Empleados", "员工"],
  reports: ["Reports", "Mga Ulat", "Informes", "报表"],
  settings: ["Settings", "Mga Setting", "Configuración", "设置"],
  free: ["Free to use", "Libreng gamitin", "Uso gratuito", "免费使用"],
  workforce: ["FREE TIME TRACKING TOOL", "LIBRENG TALAAN NG ORAS", "CONTROL HORARIO GRATUITO", "免费工时记录工具"],
  heroTitle: ["Every hour counts.", "Mahalaga ang bawat oras.", "Cada hora cuenta.", "每一小时都重要。"],

  heroText: [
    "Simplify attendance, understand labor costs, and focus on growing your business.",
    "Padaliin ang attendance, alamin ang gastos sa paggawa, at palaguin ang negosyo.",
    "Simplifica la asistencia, comprende los costos laborales y haz crecer tu negocio.",
    "简化考勤，了解人工成本，专注于业务增长。"
  ],

  openClock: ["Open Time Clock", "Buksan ang Orasan", "Abrir Reloj", "打开考勤"],
  overview: ["Workforce Overview", "Buod ng Empleyado", "Resumen Laboral", "员工概览"],
  currentWeek: ["Current workweek", "Kasalukuyang linggo", "Semana actual", "本工作周"],
  totalEmployees: ["Total Employees", "Kabuuang Empleyado", "Total de Empleados", "员工总数"],
  activeStaff: ["Active staff", "Aktibong empleyado", "Personal activo", "在职员工"],
  clockedIn: ["Clocked In", "Naka-time In", "En turno", "已上班"],
  workingNow: ["Currently clocked in", "Kasalukuyang naka-time in", "En turno actualmente", "当前已打卡"],
  hoursWorked: ["Hours Worked", "Oras ng Trabaho", "Horas Trabajadas", "工作时数"],
  laborCost: ["Estimated Labor Cost", "Tinatayang Gastos sa Sahod", "Costo Laboral Estimado", "预计人工成本"],
  grossWages: ["Estimated Gross Wages", "Tinatayang Kabuuang Sahod", "Salario Bruto Estimado", "预计税前工资"],
  liveAttendance: ["Live Attendance", "Kasalukuyang Attendance", "Asistencia Actual", "实时考勤"],
  recentActivity: ["Recent Activity", "Kamakailang Aktibidad", "Actividad Reciente", "最近活动"],
  employeeClock: ["EMPLOYEE TIME CLOCK", "ORASAN NG EMPLEYADO", "RELOJ DE EMPLEADOS", "员工打卡"],
  selectEmployee: ["Select Employee", "Pumili ng Empleyado", "Seleccionar Empleado", "选择员工"],
  clockIn: ["Clock In", "Time In", "Entrada", "上班打卡"],
  clockOut: ["Clock Out", "Time Out", "Salida", "下班打卡"],
  startBreak: ["Start Break", "Simulan ang Pahinga", "Iniciar Descanso", "开始休息"],
  endBreak: ["End Break", "Tapusin ang Pahinga", "Terminar Descanso", "结束休息"],
  employeeDetails: ["Employee Details", "Detalye ng Empleyado", "Datos del Empleado", "员工资料"],
  firstName: ["First Name", "Pangalan", "Nombre", "名字"],
  lastName: ["Last Name", "Apelyido", "Apellido", "姓氏"],
  position: ["Position", "Posisyon", "Puesto", "职位"],
  hourlyWage: ["Hourly Wage", "Sahod Kada Oras", "Salario por Hora", "时薪"],
  saveEmployee: ["Save Employee", "I-save ang Empleyado", "Guardar Empleado", "保存员工"],
  clear: ["Clear", "Burahin", "Limpiar", "清空"],
  directory: ["Employee Directory", "Listahan ng Empleyado", "Directorio de Empleados", "员工名录"],
  name: ["Name", "Pangalan", "Nombre", "姓名"],
  status: ["Status", "Katayuan", "Estado", "状态"],
  actions: ["Actions", "Mga Aksyon", "Acciones", "操作"],
  startDate: ["Start Date", "Simulang Petsa", "Fecha Inicial", "开始日期"],
  endDate: ["End Date", "Huling Petsa", "Fecha Final", "结束日期"],
  generateReport: ["Generate Report", "Gumawa ng Ulat", "Generar Informe", "生成报表"],
  exportCSV: ["Export CSV", "I-export ang CSV", "Exportar CSV", "导出CSV"],
  print: ["Print Report", "I-print ang Ulat", "Imprimir Informe", "打印报表"],
  laborSummary: ["Labor Cost Summary", "Buod ng Gastos sa Sahod", "Resumen de Costos", "人工成本汇总"],
  regularHours: ["Regular Hours", "Regular na Oras", "Horas Regulares", "正常工时"],
  overtimeHours: ["Overtime Hours", "Oras ng Overtime", "Horas Extras", "加班工时"],
  timesheets: ["Timesheets", "Talaan ng Oras", "Registro de Horas", "工时记录"],
  breakMinutes: ["Break Minutes", "Minuto ng Pahinga", "Minutos de Descanso", "休息分钟"],
  correctionHistory: ["Correction History", "Kasaysayan ng Pagwawasto", "Historial de Correcciones", "修改历史"],
  businessSettings: ["Business Settings", "Setting ng Negosyo", "Configuración del Negocio", "企业设置"],
  businessName: ["Business Name", "Pangalan ng Negosyo", "Nombre del Negocio", "企业名称"],
  currency: ["Currency", "Pera", "Moneda", "货币"],
  weeklyLimit: ["Weekly Overtime Threshold", "Lingguhang Limitasyon", "Límite Semanal", "每周加班门槛"],
  dailyLimit: ["Daily Overtime Threshold (0 = Off)", "Arawang Limitasyon (0 = Off)", "Límite Diario (0 = No)", "每日加班门槛（0为关闭）"],
  multiplier: ["Overtime Multiplier", "Multiplier ng Overtime", "Multiplicador de Horas Extras", "加班倍数"],
  weekStart: ["Workweek Begins", "Simula ng Linggo", "Inicio de Semana", "工作周开始"],
  monday: ["Monday", "Lunes", "Lunes", "星期一"],
  sunday: ["Sunday", "Linggo", "Domingo", "星期日"],
  tuesday: ["Tuesday", "Martes", "Martes", "星期二"],
  wednesday: ["Wednesday", "Miyerkules", "Miércoles", "星期三"],
  thursday: ["Thursday", "Huwebes", "Jueves", "星期四"],
  friday: ["Friday", "Biyernes", "Viernes", "星期五"],
  saturday: ["Saturday", "Sabado", "Sábado", "星期六"],

  reportNotice: [
    "Detailed rows show complete shifts. Summary totals include only hours within the selected date range.",
    "Buong shift ang nasa detalye. Ang buod ay para lamang sa napiling mga petsa.",
    "Las filas muestran turnos completos. El resumen incluye solo las horas del período seleccionado.",
    "明细显示完整班次，汇总仅包含所选日期范围内的工时。"
  ],

  settingsNotice: [
    "Overtime rules are configurable estimates. Verify applicable employment laws. Changing currency does not convert wages.",
    "Tinatayang overtime lamang ito. Suriin ang batas sa paggawa. Hindi awtomatikong kino-convert ang sahod.",
    "Las horas extras son estimaciones. Verifica las leyes laborales. Cambiar moneda no convierte salarios.",
    "加班规则仅为估算。请核实劳动法规。更改货币不会转换工资。"
  ],

  saveSettings: ["Save Settings", "I-save ang Setting", "Guardar Configuración", "保存设置"],
  backup: ["Data Backup and Recovery", "Backup at Pagbawi ng Data", "Copia y Recuperación", "数据备份与恢复"],

  backupNotice: [
    "Your data is stored in this browser. Download regular backups.",
    "Naka-save ang data sa browser na ito. Regular na mag-download ng backup.",
    "Los datos se guardan en este navegador. Descarga copias regularmente.",
    "数据保存在此浏览器中。请定期下载备份。"
  ],

  downloadBackup: ["Download Backup", "I-download ang Backup", "Descargar Copia", "下载备份"],
  restoreBackup: ["Restore Backup", "Ibalik ang Backup", "Restaurar Copia", "恢复备份"],
  editTimesheet: ["Edit Timesheet", "Baguhin ang Talaan", "Editar Registro", "编辑工时"],
  reason: ["Reason for Correction", "Dahilan ng Pagwawasto", "Motivo de Corrección", "修改原因"],
  save: ["Save", "I-save", "Guardar", "保存"],
  cancel: ["Cancel", "Kanselahin", "Cancelar", "取消"],
  active: ["Active", "Aktibo", "Activo", "在职"],
  archived: ["Archived", "Naka-archive", "Archivado", "已归档"],
  onBreak: ["On Break", "Nagpapahinga", "En Descanso", "休息中"],
  offDuty: ["Off Duty", "Walang Pasok", "Fuera de Turno", "未上班"],
  edit: ["Edit", "Baguhin", "Editar", "编辑"],
  archive: ["Archive", "I-archive", "Archivar", "归档"],
  reactivate: ["Reactivate", "Ibalik", "Reactivar", "恢复"],
  allEmployees: ["All Employees", "Lahat ng Empleyado", "Todos los Empleados", "所有员工"],
  empty: ["No records yet.", "Wala pang tala.", "Sin registros.", "暂无记录。"],
  saved: ["Saved successfully.", "Matagumpay na na-save.", "Guardado correctamente.", "保存成功。"],
  invalid: ["Please check the information entered.", "Suriin ang inilagay na impormasyon.", "Revisa los datos ingresados.", "请检查输入的信息。"],
  storageError: ["Unable to save data. Check browser storage.", "Hindi ma-save ang data.", "No se pudieron guardar los datos.", "无法保存数据。"]
};

const languageIndexes = {
  en: 0,
  fil: 1,
  es: 2,
  zh: 3
};

const locales = {
  en: "en-US",
  fil: "fil-PH",
  es: "es-ES",
  zh: "zh-CN"
};

const currencies = [
  "USD", "PHP", "CAD", "AUD", "GBP", "EUR",
  "CNY", "JPY", "SGD", "HKD", "MXN"
];

function t(key) {
  return translations[key]?.[
    languageIndexes[state.settings.language] ?? 0
  ] || key;
}

function locale() {
  return locales[state.settings.language] || "en-US";
}

function translatePage() {
  document.documentElement.lang =
    state.settings.language === "zh"
      ? "zh-CN"
      : state.settings.language;

  document.querySelectorAll("[data-i18n]").forEach(el => {
    el.textContent = t(el.dataset.i18n);
  });
}

/* DATA STORAGE */

function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return;

    const data = JSON.parse(saved);

    const candidate = {
      ...structuredClone(defaults),
      ...data,
      settings: {
        ...defaults.settings,
        ...data.settings
      }
    };

    if (!validateBackup(candidate)) {
      throw new Error("Invalid stored data.");
    }

    state = candidate;

  } catch (error) {
    console.error(error);
    notify("Unable to read saved records. Check your backup.");
  }
}

function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (error) {
    console.error(error);
    notify(t("storageError"));
    return false;
  }
}

function commit(change) {
  const previous = structuredClone(state);

  change();

  if (!saveData()) {
    state = previous;
    renderAll();
    return false;
  }

  renderAll();
  return true;
}

function uid() {
  return globalThis.crypto?.randomUUID
    ? crypto.randomUUID()
    : Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function notify(message) {
  $("toast").textContent = message;
  $("toast").classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    $("toast").classList.remove("show");
  }, 3500);
}

function logActivity(message) {
  state.activity.unshift({
    message,
    time: Date.now()
  });

  state.activity = state.activity.slice(0, 200);
}

/* FORMATTING */

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));
}

const esc = escapeHTML;

function money(value) {
  return new Intl.NumberFormat(locale(), {
    style: "currency",
    currency: state.settings.currency
  }).format(value || 0);
}

function number(value) {
  return Number(value || 0).toFixed(2);
}

function employeeName(id) {
  const employee = state.employees.find(e => e.id === id);

  return employee
    ? `${employee.firstName} ${employee.lastName}`
    : "Unknown Employee";
}

function formatDate(timestamp) {
  return timestamp != null
    ? new Date(timestamp).toLocaleString(locale())
    : "—";
}

function localDate(timestamp = Date.now()) {
  const date = new Date(timestamp);

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")
  ].join("-");
}

function localDateTime(timestamp) {
  const date = new Date(timestamp);

  return localDate(timestamp) + "T" +
    String(date.getHours()).padStart(2, "0") + ":" +
    String(date.getMinutes()).padStart(2, "0") + ":" +
    String(date.getSeconds()).padStart(2, "0");
}

function dayStart(timestamp) {
  const date = new Date(timestamp);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}

function nextDay(timestamp) {
  const date = new Date(dayStart(timestamp));
  date.setDate(date.getDate() + 1);
  return date.getTime();
}

function weekStart(timestamp) {
  const date = new Date(dayStart(timestamp));

  const difference =
    (date.getDay() - state.settings.weekStart + 7) % 7;

  date.setDate(date.getDate() - difference);

  return date.getTime();
}

function weekEnd(timestamp) {
  const date = new Date(weekStart(timestamp));
  date.setDate(date.getDate() + 7);
  return date.getTime();
}

/* NAVIGATION */

function showPage(page) {
  if (!$(page)?.classList.contains("page")) {
    page = "dashboard";
  }

  document.querySelectorAll(".page").forEach(section => {
    section.classList.toggle("active", section.id === page);
  });

  document.querySelectorAll(".nav-button").forEach(button => {
    const active = button.dataset.page === page;

    button.classList.toggle("active", active);

    if (active) {
      button.setAttribute("aria-current", "page");
    } else {
      button.removeAttribute("aria-current");
    }
  });

  if (location.hash !== "#" + page) {
    history.replaceState(null, "", "#" + page);
  }

  window.scrollTo(0, 0);
}

/* LIVE CLOCK */

function updateClock() {
  const now = new Date();

  const time = now.toLocaleTimeString(locale(), {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  });

  const date = now.toLocaleDateString(locale(), {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric"
  });

  $("headerTime").textContent = time;
  $("headerDate").textContent = date;
  $("liveClock").textContent = time;
  $("liveDate").textContent = date;

  updateClockStatus();
}

/* EMPLOYEE MANAGEMENT */

function clearEmployeeForm() {
  $("employeeForm").reset();
  $("employeeId").value = "";
}

function saveEmployee(event) {
  event.preventDefault();

  const id = $("employeeId").value;
  const firstName = $("firstName").value.trim();
  const lastName = $("lastName").value.trim();
  const position = $("position").value.trim();
  const wage = Number($("hourlyWage").value);

  if (!firstName || !lastName ||
      !Number.isFinite(wage) || wage < 0) {
    notify(t("invalid"));
    return;
  }

  const success = commit(() => {
    const existing = state.employees.find(e => e.id === id);

    if (existing) {
      Object.assign(existing, {
        firstName, lastName, position, wage
      });
    } else {
      state.employees.push({
        id: uid(),
        firstName,
        lastName,
        position,
        wage,
        active: true,
        createdAt: Date.now()
      });
    }

    logActivity(`${firstName} ${lastName}: ${t("saved")}`);
  });

  if (success) {
    clearEmployeeForm();
    notify(t("saved"));
  }
}

function editEmployee(id) {
  const employee = state.employees.find(e => e.id === id);

  if (!employee) return;

  $("employeeId").value = employee.id;
  $("firstName").value = employee.firstName;
  $("lastName").value = employee.lastName;
  $("position").value = employee.position || "";
  $("hourlyWage").value = employee.wage;

  showPage("employees");
}

function toggleEmployee(id) {
  const employee = state.employees.find(e => e.id === id);

  if (!employee) return;

  if (employee.active && openShift(id)) {
    notify("Clock out this employee before archiving.");
    return;
  }

  if (!confirm(`${employee.active ? t("archive") : t("reactivate")}: ${employeeName(id)}?`)) {
    return;
  }

  commit(() => {
    employee.active = !employee.active;

    logActivity(
      `${employeeName(id)}: ${employee.active ? t("active") : t("archived")}`
    );
  });
}

function renderEmployees() {
  $("employeeTable").innerHTML =
    state.employees.map(employee => `
      <tr>
        <td><strong>${esc(employeeName(employee.id))}</strong></td>
        <td>${esc(employee.position || "—")}</td>
        <td>${esc(money(employee.wage))}</td>

        <td>
          <span class="badge ${employee.active ? "active" : "inactive"}">
            ${t(employee.active ? "active" : "archived")}
          </span>
        </td>

        <td>
          <button class="secondary small-button"
                  data-action="edit-employee"
                  data-id="${esc(employee.id)}">${t("edit")}</button>

          <button class="secondary small-button"
                  data-action="toggle-employee"
                  data-id="${esc(employee.id)}">
            ${t(employee.active ? "archive" : "reactivate")}
          </button>
        </td>
      </tr>
    `).join("") ||
    `<tr><td colspan="5" class="empty">${t("empty")}</td></tr>`;

  const selectedClock = $("clockEmployee").value;
  const selectedReport = $("reportEmployee").value;

  $("clockEmployee").innerHTML =
    `<option value="">${t("selectEmployee")}</option>` +
    state.employees.filter(e => e.active).map(e =>
      `<option value="${esc(e.id)}">${esc(employeeName(e.id))}</option>`
    ).join("");

  $("reportEmployee").innerHTML =
    `<option value="">${t("allEmployees")}</option>` +
    state.employees.map(e =>
      `<option value="${esc(e.id)}">${esc(employeeName(e.id))}</option>`
    ).join("");

  $("clockEmployee").value = selectedClock;
  $("reportEmployee").value = selectedReport;
}

/* ATTENDANCE ENGINE */

function openShift(employeeId) {
  return state.shifts.find(shift =>
    shift.employeeId === employeeId && shift.end == null
  );
}

function currentBreak(shift) {
  return shift?.breaks.find(b => b.end == null);
}

function selectedEmployee() {
  return state.employees.find(e =>
    e.id === $("clockEmployee").value && e.active
  );
}

function clockIn() {
  const employee = selectedEmployee();

  if (!employee || openShift(employee.id)) return;

  const now = Date.now();

  const overlaps = state.shifts.some(s =>
    s.employeeId === employee.id &&
    (s.end == null || s.end > now)
  );

  if (overlaps) {
    notify("An overlapping shift already exists.");
    return;
  }

  if (commit(() => {
    state.shifts.push({
      id: uid(),
      employeeId: employee.id,
      start: now,
      end: null,
      wage: employee.wage,
      breaks: []
    });

    logActivity(`${employeeName(employee.id)}: ${t("clockIn")}`);
  })) {
    notify(t("clockIn") + " ✓");
  }
}

function clockOut() {
  const employee = selectedEmployee();
  const shift = employee && openShift(employee.id);

  if (!shift) return;

  const now = Date.now();

  const latestBreak = shift.breaks.at(-1);

  if (now <= shift.start ||
      (latestBreak && now < (latestBreak.end ?? latestBreak.start))) {
    notify("Invalid clock-out time. Check the device clock.");
    return;
  }

  if (commit(() => {
    const pause = currentBreak(shift);

    if (pause) pause.end = now;

    shift.end = now;

    logActivity(`${employeeName(employee.id)}: ${t("clockOut")}`);
  })) {
    notify(t("clockOut") + " ✓");
  }
}

function startBreak() {
  const employee = selectedEmployee();
  const shift = employee && openShift(employee.id);

  if (!shift || currentBreak(shift)) return;

  const now = Date.now();
  const latestBreak = shift.breaks.at(-1);

  if (now < shift.start ||
      (latestBreak && now < latestBreak.end)) {
    notify("Check the device clock.");
    return;
  }

  commit(() => {
    shift.breaks.push({
      start: now,
      end: null
    });

    logActivity(`${employeeName(employee.id)}: ${t("startBreak")}`);
  });
}

function endBreak() {
  const employee = selectedEmployee();
  const shift = employee && openShift(employee.id);
  const pause = currentBreak(shift);

  if (!pause) return;

  const now = Date.now();

  if (now < pause.start) {
    notify("Check the device clock.");
    return;
  }

  commit(() => {
    pause.end = now;

    logActivity(`${employeeName(employee.id)}: ${t("endBreak")}`);
  });
}

function breakDuration(shift, now = Date.now()) {
  return shift.breaks.reduce((total, pause) => {
    return total + Math.max(0, (pause.end ?? now) - pause.start);
  }, 0);
}

function workedHours(shift, now = Date.now()) {
  return Math.max(
    0,
    ((shift.end ?? now) - shift.start - breakDuration(shift, now)) / HOUR
  );
}

function updateClockStatus() {
  const employee = selectedEmployee();
  const shift = employee && openShift(employee.id);
  const pause = currentBreak(shift);

  $("clockInButton").disabled = !employee || !!shift;
  $("clockOutButton").disabled = !shift;
  $("breakButton").disabled = !shift || !!pause;
  $("endBreakButton").disabled = !pause;

  if (!employee) {
    $("clockStatus").textContent = t("selectEmployee");
    return;
  }

  $("clockStatus").textContent = shift
    ? `${pause ? t("onBreak") : t("clockedIn")} · ${number(workedHours(shift))} h`
    : t("offDuty");
}

/* OVERTIME CALCULATION ENGINE */

/*
  Calculates work intervals excluding unpaid breaks.

  Splits work at local midnight and report boundaries.

  Uses configurable daily and weekly overtime thresholds.

  Avoids counting the same overtime hours twice.

  Preserves the hourly wage recorded at clock-in.
*/

function workIntervals(shift, now) {
  const end = shift.end ?? now;

  if (end <= shift.start) return [];

  const pauses = [...shift.breaks].sort((a, b) => a.start - b.start);

  const intervals = [];
  let cursor = shift.start;

  for (const pause of pauses) {
    const start = Math.max(shift.start, pause.start);
    const stop = Math.min(end, pause.end ?? now);

    if (stop <= cursor) continue;

    if (start > cursor) {
      intervals.push([cursor, Math.min(start, end)]);
    }

    cursor = Math.max(cursor, stop);
  }

  if (cursor < end) {
    intervals.push([cursor, end]);
  }

  return intervals.filter(([a, b]) => b > a);
}

function calculateLabor(from, to, includeOpen = false, employeeId = "") {
  const daily = new Map();
  const weekly = new Map();
  const results = new Map();
  const now = Date.now();

  const shifts = state.shifts
    .filter(s =>
      (includeOpen || s.end != null) &&
      (!employeeId || s.employeeId === employeeId) &&
      (s.end ?? now) > weekStart(from) &&
      s.start < to
    )
    .sort((a, b) => a.start - b.start);

  for (const shift of shifts) {
    const wage = Number(shift.wage);

    for (const interval of workIntervals(shift, now)) {
      let cursor = Math.max(interval[0], weekStart(from));

      while (cursor < interval[1] && cursor < to) {

        let end = Math.min(interval[1], nextDay(cursor), to);

        if (cursor < from && end > from) {
          end = from;
        }

        const hours = (end - cursor) / HOUR;

        if (hours <= 0) break;

        const dayKey = shift.employeeId + ":" + dayStart(cursor);
        const weekKey = shift.employeeId + ":" + weekStart(cursor);

        const dayUsed = daily.get(dayKey) || 0;
        const weekUsed = weekly.get(weekKey) || 0;

        const dailyRemaining = state.settings.dailyLimit > 0
          ? Math.max(0, state.settings.dailyLimit - dayUsed)
          : Infinity;

        const weeklyRemaining = Math.max(
          0,
          state.settings.weeklyLimit - weekUsed
        );

        const regular = Math.min(
          hours,
          dailyRemaining,
          weeklyRemaining
        );

        const overtime = Math.max(0, hours - regular);

        daily.set(dayKey, dayUsed + hours);
        weekly.set(weekKey, weekUsed + regular);

        if (cursor >= from) {

          const row = results.get(shift.employeeId) || {
            employeeId: shift.employeeId,
            regular: 0,
            overtime: 0,
            hours: 0,
            wages: 0
          };

          row.regular += regular;
          row.overtime += overtime;
          row.hours += hours;

          row.wages +=
            regular * wage +
            overtime * wage * state.settings.multiplier;

          results.set(shift.employeeId, row);
        }

        cursor = end;
      }
    }
  }

  return [...results.values()];
}

/* DASHBOARD */

function renderAttendance() {
  const active = state.employees.filter(e => e.active);

  const html = active.map(employee => {
    const shift = openShift(employee.id);
    const pause = currentBreak(shift);

    const status = pause
      ? "onBreak"
      : shift
        ? "clockedIn"
        : "offDuty";

    return `
      <div class="activity-item">
        <div>
          <strong>${esc(employeeName(employee.id))}</strong>
          <small>${esc(employee.position || "—")}</small>
          ${shift ? `<small>${esc(formatDate(shift.start))}</small>` : ""}
        </div>

        <span class="badge ${pause ? "break" : shift ? "active" : "inactive"}">
          ${t(status)}
        </span>
      </div>
    `;
  }).join("") || `<div class="empty">${t("empty")}</div>`;

  $("attendanceList").innerHTML = html;
  $("clockAttendance").innerHTML = html;
}

function renderDashboard() {
  const now = Date.now();

  const rows = calculateLabor(
    weekStart(now),
    weekEnd(now),
    true
  );

  $("totalEmployees").textContent =
    state.employees.filter(e => e.active).length;

  $("activeEmployees").textContent =
    state.shifts.filter(s => s.end == null).length;

  $("weekHours").textContent = number(
    rows.reduce((total, row) => total + row.hours, 0)
  );

  $("weekCost").textContent = money(
    rows.reduce((total, row) => total + row.wages, 0)
  );

  $("activityList").innerHTML =
    state.activity.slice(0, 8).map(activity => `
      <div class="activity-item">
        <div>
          <strong>${esc(activity.message)}</strong>
          <small>${esc(formatDate(activity.time))}</small>
        </div>
      </div>
    `).join("") ||
    `<div class="empty">${t("empty")}</div>`;

  renderAttendance();
}

/* REPORTS */

function getReportRange() {
  const start = $("reportStart").value;
  const end = $("reportEnd").value;

  if (!start || !end || end < start) {
    return null;
  }

  const from = new Date(start + "T00:00:00").getTime();
  const to = nextDay(new Date(end + "T00:00:00").getTime());

  if (!Number.isFinite(from) || !Number.isFinite(to)) {
    return null;
  }

  return { from, to, start, end };
}

function renderReport() {
  const range = getReportRange();

  if (!range) {
    reportRows = [];
    $("reportPeriod").textContent = t("invalid");
    $("reportTable").innerHTML = "";
    $("timesheetTable").innerHTML = "";
    $("reportRegular").textContent = "0.00";
    $("reportOvertime").textContent = "0.00";
    $("reportTotal").textContent = "0.00";
    $("reportWages").textContent = money(0);
    return;
  }

  const selected = $("reportEmployee").value;

  reportRows = calculateLabor(
    range.from,
    range.to,
    false,
    selected
  );

  $("reportPeriod").textContent =
    `${range.start} — ${range.end}`;

  const totals = reportRows.reduce((sum, row) => {
    sum.regular += row.regular;
    sum.overtime += row.overtime;
    sum.hours += row.hours;
    sum.wages += row.wages;
    return sum;
  }, {
    regular: 0,
    overtime: 0,
    hours: 0,
    wages: 0
  });

  $("reportRegular").textContent = number(totals.regular);
  $("reportOvertime").textContent = number(totals.overtime);
  $("reportTotal").textContent = number(totals.hours);
  $("reportWages").textContent = money(totals.wages);

  $("reportTable").innerHTML =
    reportRows.map(row => `
      <tr>
        <td>${esc(employeeName(row.employeeId))}</td>
        <td>${number(row.regular)}</td>
        <td>${number(row.overtime)}</td>
        <td>${number(row.hours)}</td>
        <td><strong>${esc(money(row.wages))}</strong></td>
      </tr>
    `).join("") ||
    `<tr><td colspan="5" class="empty">${t("empty")}</td></tr>`;

  const shifts = state.shifts.filter(shift =>
    shift.end != null &&
    shift.start < range.to &&
    shift.end > range.from &&
    (!selected || shift.employeeId === selected)
  ).sort((a, b) => b.start - a.start);

  $("timesheetTable").innerHTML =
    shifts.map(shift => `
      <tr>
        <td>${esc(employeeName(shift.employeeId))}</td>
        <td>${esc(formatDate(shift.start))}</td>
        <td>${esc(formatDate(shift.end))}</td>
        <td>${number(breakDuration(shift) / MINUTE)}</td>
        <td>${number(workedHours(shift))}</td>

        <td class="no-print">
          <button class="secondary small-button"
                  data-action="edit-shift"
                  data-id="${esc(shift.id)}">${t("edit")}</button>
        </td>
      </tr>
    `).join("") ||
    `<tr><td colspan="6" class="empty">${t("empty")}</td></tr>`;

  $("auditList").innerHTML =
    [...state.audit].reverse().map(entry => `
      <div class="activity-item">
        <div>
          <strong>${esc(employeeName(entry.employeeId))}</strong>
          <small>${esc(entry.reason)}</small>
          <small>${esc(formatDate(entry.time))}</small>

          <small>
            ${esc(formatDate(entry.before.start))} —
            ${esc(formatDate(entry.before.end))}
          </small>

          <small>
            → ${esc(formatDate(entry.after.start))} —
            ${esc(formatDate(entry.after.end))}
          </small>
        </div>
      </div>
    `).join("") ||
    `<div class="empty">${t("empty")}</div>`;
}

/* TIMESHEET CORRECTIONS */

function editShift(id) {
  const shift = state.shifts.find(s => s.id === id && s.end != null);

  if (!shift) return;

  $("editShiftId").value = id;
  $("editIn").value = localDateTime(shift.start);
  $("editOut").value = localDateTime(shift.end);
  $("editBreak").value = number(breakDuration(shift) / MINUTE);
  $("editReason").value = "";

  $("editDialog").showModal();
}

function saveCorrection(event) {
  event.preventDefault();

  const shift = state.shifts.find(s =>
    s.id === $("editShiftId").value && s.end != null
  );

  if (!shift) return;

  const start = new Date($("editIn").value).getTime();
  const end = new Date($("editOut").value).getTime();
  const minutes = Number($("editBreak").value);
  const reason = $("editReason").value.trim();

  if (!Number.isFinite(start) ||
      !Number.isFinite(end) ||
      !Number.isFinite(minutes) ||
      end <= start ||
      end > Date.now() ||
      minutes < 0 ||
      minutes * MINUTE >= end - start ||
      !reason) {
    notify(t("invalid"));
    return;
  }

  const overlap = state.shifts.some(other =>
    other.id !== shift.id &&
    other.employeeId === shift.employeeId &&
    other.start < end &&
    (other.end ?? Infinity) > start
  );

  if (overlap) {
    notify("This correction overlaps another shift.");
    return;
  }

  const success = commit(() => {
    const before = structuredClone(shift);

    const preserveBreaks =
      Math.floor(shift.start / 1000) === Math.floor(start / 1000) &&
      Math.floor(shift.end / 1000) === Math.floor(end / 1000) &&
      number(breakDuration(shift) / MINUTE) === number(minutes);

    if (!preserveBreaks) {

      shift.start = start;
      shift.end = end;

      const breakLength = minutes * MINUTE;
      const breakStart = start + (end - start - breakLength) / 2;

      shift.breaks = minutes > 0
        ? [{ start: breakStart, end: breakStart + breakLength }]
        : [];
    }

    state.audit.push({
      id: uid(),
      shiftId: shift.id,
      employeeId: shift.employeeId,
      before,
      after: structuredClone(shift),
      reason,
      time: Date.now()
    });

    logActivity(`${employeeName(shift.employeeId)}: ${t("editTimesheet")}`);
  });

  if (success) {
    $("editDialog").close();
    notify(t("saved"));
  }
}

/* FILE EXPORTS */

function downloadFile(content, filename, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);

  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = filename;

  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function csvCell(value) {
  let text = String(value ?? "");

  // Reduce spreadsheet formula-injection risk.
  if (/^[\s]*[=+\-@]/.test(text) || /^[\t\r\n]/.test(text)) {
    text = "'" + text;
  }

  return '"' + text.replace(/"/g, '""') + '"';
}

function exportCSV() {
  renderReport();

  const range = getReportRange();

  if (!range) {
    notify(t("invalid"));
    return;
  }

  const rows = [
    [
      "Employee",
      "Regular Hours",
      "Overtime Hours",
      "Total Hours",
      "Estimated Gross Wages",
      "Currency"
    ],

    ...reportRows.map(row => [
      employeeName(row.employeeId),
      number(row.regular),
      number(row.overtime),
      number(row.hours),
      number(row.wages),
      state.settings.currency
    ])
  ];

  const csv = rows.map(row =>
    row.map(csvCell).join(",")
  ).join("\r\n");

  downloadFile(
    "\uFEFF" + csv,
    `hataw-report-${range.start}-${range.end}.csv`,
    "text/csv;charset=utf-8"
  );
}

function downloadBackup() {
  downloadFile(
    JSON.stringify(state, null, 2),
    `hataw-negosyo-backup-${localDate()}.json`,
    "application/json"
  );
}

/* BACKUP VALIDATION */

function validSettings(settings) {
  return settings &&
    typeof settings.businessName === "string" &&
    settings.businessName.trim().length > 0 &&
    currencies.includes(settings.currency) &&
    Object.hasOwn(languageIndexes, settings.language) &&
    Number.isFinite(settings.weeklyLimit) &&
    settings.weeklyLimit >= 1 &&
    settings.weeklyLimit <= 168 &&
    Number.isFinite(settings.dailyLimit) &&
    settings.dailyLimit >= 0 &&
    settings.dailyLimit <= 24 &&
    Number.isFinite(settings.multiplier) &&
    settings.multiplier >= 1 &&
    settings.multiplier <= 10 &&
    Number.isInteger(settings.weekStart) &&
    settings.weekStart >= 0 &&
    settings.weekStart <= 6;
}

function validTimestamp(value) {
  return Number.isFinite(value) &&
    value >= 0 &&
    value <= Date.now() &&
    Number.isFinite(new Date(value).getTime());
}

function validateBackup(data) {
  if (!data || typeof data !== "object" ||
      !Array.isArray(data.employees) ||
      !Array.isArray(data.shifts) ||
      !Array.isArray(data.audit) ||
      !validSettings(data.settings)) return false;

  const ids = new Set();

  for (const employee of data.employees) {

    if (!employee ||
        typeof employee.id !== "string" ||
        ids.has(employee.id) ||
        typeof employee.firstName !== "string" ||
        typeof employee.lastName !== "string" ||
        !Number.isFinite(employee.wage) ||
        employee.wage < 0 ||
        typeof employee.active !== "boolean") return false;

    ids.add(employee.id);
  }

  const shiftIds = new Set();

  for (const shift of data.shifts) {

    if (!shift ||
        typeof shift.id !== "string" ||
        shiftIds.has(shift.id) ||
        !ids.has(shift.employeeId) ||
        !validTimestamp(shift.start) ||
        !Number.isFinite(shift.wage) ||
        shift.wage < 0 ||
        !Array.isArray(shift.breaks)) return false;

    shiftIds.add(shift.id);

    if (shift.end !== null &&
        (!validTimestamp(shift.end) ||
         shift.end <= shift.start)) return false;

    if (shift.end === null &&
        !data.employees.find(e => e.id === shift.employeeId)?.active) {
      return false;
    }

    let lastEnd = shift.start;

    for (const pause of shift.breaks) {

      if (!pause ||
          !validTimestamp(pause.start) ||
          pause.start < lastEnd ||
          pause.start > (shift.end ?? Date.now())) return false;

      if (pause.end === null) {

        if (shift.end !== null) return false;

        lastEnd = Infinity;

      } else {

        if (!validTimestamp(pause.end) ||
            pause.end < pause.start ||
            pause.end > (shift.end ?? Date.now())) return false;

        lastEnd = pause.end;
      }
    }
  }

  const ordered = [...data.shifts].sort((a, b) => a.start - b.start);
  const lastShifts = new Map();

  for (const shift of ordered) {

    const previous = lastShifts.get(shift.employeeId);

    if (previous && (previous.end ?? Infinity) > shift.start) {
      return false;
    }

    lastShifts.set(shift.employeeId, shift);
  }

  if (!data.audit.every(entry =>
    entry &&
    typeof entry.reason === "string" &&
    validTimestamp(entry.time) &&
    entry.before &&
    entry.after &&
    validTimestamp(entry.before.start) &&
    validTimestamp(entry.before.end) &&
    validTimestamp(entry.after.start) &&
    validTimestamp(entry.after.end)
  )) return false;

  if (data.activity !== undefined &&
      (!Array.isArray(data.activity) ||
       !data.activity.every(entry =>
         entry &&
         typeof entry.message === "string" &&
         validTimestamp(entry.time)
       ))) return false;

  return true;
}

async function restoreBackup(event) {
  const file = event.target.files[0];

  if (!file) return;

  try {

    if (file.size > 10000000) {
      throw new Error("Backup is too large.");
    }

    const data = JSON.parse(await file.text());

    if (!validateBackup(data)) {
      throw new Error("Invalid backup.");
    }

    if (!confirm("Replace all current records with this backup?")) {
      return;
    }

    const previous = structuredClone(state);

    state = {
      ...structuredClone(defaults),
      ...data,
      settings: {
        ...defaults.settings,
        ...data.settings
      }
    };

    if (!saveData()) {
      state = previous;
      return;
    }

    fillSettings();
    renderAll();

    notify("Backup restored successfully.");

  } catch (error) {

    notify("Unable to restore this backup.");
    console.error(error);

  } finally {

    $("restoreFile").value = "";

  }
}

/* BUSINESS SETTINGS */

function fillSettings() {
  const settings = state.settings;

  $("businessName").value = settings.businessName;
  $("currency").value = settings.currency;
  $("languageSelect").value = settings.language;
  $("weeklyLimit").value = settings.weeklyLimit;
  $("dailyLimit").value = settings.dailyLimit;
  $("multiplier").value = settings.multiplier;
  $("weekStart").value = settings.weekStart;
}

function saveSettings(event) {
  event.preventDefault();

  const next = {
    ...state.settings,
    businessName: $("businessName").value.trim(),
    currency: $("currency").value,
    weeklyLimit: Number($("weeklyLimit").value),
    dailyLimit: Number($("dailyLimit").value),
    multiplier: Number($("multiplier").value),
    weekStart: Number($("weekStart").value)
  };

  if (!validSettings(next)) {
    notify(t("invalid"));
    return;
  }

  const changedRules =
    next.weeklyLimit !== state.settings.weeklyLimit ||
    next.dailyLimit !== state.settings.dailyLimit ||
    next.multiplier !== state.settings.multiplier ||
    next.weekStart !== state.settings.weekStart ||
    next.currency !== state.settings.currency;

  if (changedRules && state.shifts.length &&
      !confirm("These settings will also change historical report estimates. Continue?")) {
    return;
  }

  if (commit(() => {
    state.settings = next;
    logActivity(t("saveSettings"));
  })) {
    notify(t("saved"));
  }
}

/* RENDER APPLICATION */

function renderAll() {
  $("businessTitle").textContent = state.settings.businessName;
  $("languageSelect").value = state.settings.language;

  translatePage();
  renderEmployees();
  renderDashboard();
  renderReport();
  updateClock();
}

/* EVENT LISTENERS */

document.querySelectorAll("[data-page]").forEach(button => {

  button.addEventListener("click", () => {
    showPage(button.dataset.page);
  });

});

document.querySelectorAll("[data-go]").forEach(button => {

  button.addEventListener("click", () => {
    showPage(button.dataset.go);
  });

});

document.addEventListener("click", event => {

  const button = event.target.closest("[data-action]");

  if (!button) return;

  const id = button.dataset.id;

  switch (button.dataset.action) {

    case "edit-employee":
      editEmployee(id);
      break;

    case "toggle-employee":
      toggleEmployee(id);
      break;

    case "edit-shift":
      editShift(id);
      break;

  }
});

$("employeeForm").addEventListener("submit", saveEmployee);
$("clearEmployee").addEventListener("click", clearEmployeeForm);

$("clockEmployee").addEventListener("change", updateClockStatus);
$("clockInButton").addEventListener("click", clockIn);
$("clockOutButton").addEventListener("click", clockOut);
$("breakButton").addEventListener("click", startBreak);
$("endBreakButton").addEventListener("click", endBreak);

$("generateReport").addEventListener("click", renderReport);
$("exportCSV").addEventListener("click", exportCSV);

$("printReport").addEventListener("click", () => {

  if (!getReportRange()) {
    notify(t("invalid"));
    return;
  }

  renderReport();
  window.print();

});

$("correctionForm").addEventListener("submit", saveCorrection);

$("cancelEdit").addEventListener("click", () => {
  $("editDialog").close();
});

$("settingsForm").addEventListener("submit", saveSettings);

$("languageSelect").addEventListener("change", event => {

  commit(() => {
    state.settings.language = event.target.value;
  });

});

$("backupButton").addEventListener("click", downloadBackup);

$("restoreButton").addEventListener("click", () => {
  $("restoreFile").click();
});

$("restoreFile").addEventListener("change", restoreBackup);

window.addEventListener("hashchange", () => {
  showPage(location.hash.slice(1));
});

/* INITIALIZATION */

loadData();
fillSettings();

$("reportStart").value = localDate(weekStart(Date.now()));
$("reportEnd").value = localDate();

renderAll();
showPage(location.hash.slice(1) || "dashboard");

setInterval(updateClock, 1000);
setInterval(renderDashboard, 30000);
