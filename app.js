"use strict";

const storageKey = "intern-search.v1";
const statuses = ["Teyit bekliyor", "Taslak hazır", "Gönderildi", "Teslim edilemedi", "Yanıt geldi"];
const sentStatuses = new Set(statuses.slice(2));
const fields = [
  "company", "city", "area", "email", "source", "status", "scale", "interest", "notes",
  "applicant", "term", "experience", "subject", "body",
];

const element = id => document.getElementById(id);
const emailPattern = /^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/u;
const clean = value => typeof value === "string" ? value.trim() : "";
const searchKey = value => value.toLocaleLowerCase("tr").normalize("NFD").replace(/\p{Diacritic}/gu, "").replaceAll("ı", "i");
const companyKey = record => searchKey(record.company + "\u0000" + record.city);
const editor = element("editor");
const form = element("company-form");
const list = element("companies");
const notice = element("notice");
const editorNotice = element("editor-notice");
const statusFilter = element("status-filter");

let companies = [];
let editing = null;

function webAddress(value) {
  try {
    const url = new URL(value);
    if (url.protocol === "https:" || url.protocol === "http:") return url.href;
  } catch {
    return "";
  }
  return "";
}

function normalize(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const record = Object.fromEntries(fields.map(key => [key, clean(raw[key])]));
  record.company ||= clean(raw.name);
  record.city ||= clean(raw.location);
  record.email ||= clean(raw.to);
  record.notes ||= clean(raw.contactNote);
  record.source = webAddress(record.email) || webAddress(record.source);
  if (!emailPattern.test(record.email)) record.email = "";
  if (!statuses.includes(record.status)) record.status = record.body ? "Taslak hazır" : "Teyit bekliyor";
  const stars = record.scale.match(/^★{1,5}/u)?.[0]?.length;
  record.scale = stars ? String(stars) : /^[1-5]$/.test(record.scale) ? record.scale : "";
  return record.company ? record : null;
}

function parseCsv(text, separator) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let index = 0; index < text.length; index++) {
    const char = text[index];
    if (char === '"' && quoted && text[index + 1] === '"') {
      field += '"';
      index++;
    } else if (char === '"' && (quoted || field === "")) {
      quoted = !quoted;
    } else if (!quoted && char === separator) {
      row.push(field);
      field = "";
    } else if (!quoted && (char === "\n" || char === "\r")) {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
      if (char === "\r" && text[index + 1] === "\n") index++;
    } else {
      field += char;
    }
  }
  if (quoted) throw new Error("CSV dosyasında tamamlanmamış bir tırnak var.");
  if (row.length || field) rows.push([...row, field]);
  return rows;
}

function importCsv(text) {
  const columns = new Map([
    ["sirket", "company"], ["company", "company"], ["ilce / yerleske", "city"],
    ["sehir", "city"], ["city", "city"], ["faaliyet alani", "area"], ["area", "area"],
    ["e-posta / basvuru adresi", "email"], ["e-posta", "email"], ["email", "email"],
    ["kaynak", "source"], ["source", "source"], ["not", "notes"], ["notes", "notes"],
    ["takip durumu", "status"], ["status", "status"], ["sirket olcegi", "scale"], ["scale", "scale"],
  ]);
  for (const separator of [",", ";", "\t"]) {
    let rows;
    try {
      rows = parseCsv(text, separator);
    } catch {
      continue;
    }
    const heading = rows.findIndex(row => row.length > 1 && row.some(cell => columns.get(searchKey(cell.trim())) === "company"));
    if (heading < 0) continue;
    const keys = rows[heading].map(cell => columns.get(searchKey(cell.trim())));
    return rows.slice(heading + 1).map(row => Object.fromEntries(
      keys.flatMap((key, index) => key ? [[key, row[index]]] : []),
    ));
  }
  throw new Error("CSV dosyasında Şirket veya Company sütunu bulunamadı.");
}

function commit(records) {
  localStorage.setItem(storageKey, JSON.stringify(records));
  companies = records;
  render();
}

function render() {
  const query = searchKey(element("query").value.trim());
  const status = statusFilter.value;
  const visible = companies.filter(record => {
    const searchable = searchKey([record.company, record.city, record.area].join(" "));
    return (!status || record.status === status) && searchable.includes(query);
  });
  const nodes = visible.map(record => {
    const item = element("company-row").content.firstElementChild.cloneNode(true);
    item.querySelector(".company-name").textContent = record.company;
    item.querySelector(".company-detail").textContent =
      [record.city, record.area, record.scale ? "★".repeat(Number(record.scale)) : ""].filter(Boolean).join(" · ");
    const badge = item.querySelector(".status");
    badge.textContent = record.status;
    badge.dataset.state = record.status;
    const link = item.querySelector(".source");
    if (record.source) link.href = record.source;
    else link.hidden = true;
    item.querySelector(".edit").addEventListener("click", () => openEditor(record));
    return item;
  });
  list.replaceChildren(...nodes);
  element("total").textContent = companies.length;
  element("sent").textContent = companies.filter(record => sentStatuses.has(record.status)).length;
  element("failed").textContent = companies.filter(record => record.status === "Teslim edilemedi").length;
  const empty = element("empty");
  empty.hidden = visible.length > 0;
  empty.textContent = companies.length ? "Bu aramaya uyan şirket bulunamadı." : "Şirket ekleyerek veya bir listeyi içe aktararak başlayabilirsin.";
}

function openEditor(record = null) {
  editing = record;
  form.reset();
  for (const key of fields) form.elements[key].value = record?.[key] ?? "";
  form.elements.status.value ||= statuses[0];
  element("editor-title").textContent = record ? record.company : "Şirket ekle";
  element("draft-section").open = Boolean(record?.body);
  editorNotice.textContent = "";
  editor.showModal();
}

for (const status of statuses) {
  statusFilter.append(new Option(status, status));
  form.elements.status.append(new Option(status, status));
}

try {
  companies = JSON.parse(localStorage.getItem(storageKey) ?? "[]").map(normalize).filter(Boolean);
} catch {
  notice.textContent = "Önceki kayıtlar okunamadı. Bir JSON yedeğini içe aktarabilirsin.";
}
render();

element("query").addEventListener("input", render);
statusFilter.addEventListener("change", render);
element("add-button").addEventListener("click", () => openEditor());
element("close-editor").addEventListener("click", () => editor.close());

form.addEventListener("submit", event => {
  event.preventDefault();
  const record = normalize(Object.fromEntries(new FormData(form)));
  if (!record) {
    editorNotice.textContent = "Şirket adını gir.";
    return;
  }
  if (companies.some(other => other !== editing && companyKey(other) === companyKey(record))) {
    editorNotice.textContent = "Bu şirket ve yerleşke listede zaten var.";
    return;
  }
  try {
    commit(editing ? companies.map(other => other === editing ? record : other) : [...companies, record]);
    editor.close();
    notice.textContent = record.company + " kaydedildi.";
  } catch {
    editorNotice.textContent = "Kayıt tarayıcıya yazılamadı.";
  }
});

element("generate-draft").addEventListener("click", () => {
  const record = normalize(Object.fromEntries(new FormData(form)));
  if (!record?.applicant || !record.term || !record.experience) {
    editorNotice.textContent = "Taslak için şirket adını, ad soyadını, dönemi ve ilgili deneyimini gir.";
    return;
  }
  const subject = record.term + " gönüllü staj başvurusu";
  const opening = "Ben " + record.applicant + ". " + record.term + " döneminde " + record.company + " ekibinizde gönüllü staj yapmak istiyorum.";
  const interest = record.interest || (record.area ? record.area + " alanındaki çalışmalarınız ilgimi çekti." : "");
  const request = "Gönüllü stajyer kabul ediyorsanız görüşmek isterim. Stajın sigorta ve başvuru koşullarını da öğrenebilir miyim?";
  form.elements.subject.value = subject;
  form.elements.body.value = ["Merhaba,", opening, [interest, record.experience].filter(Boolean).join(" "), request, "İyi çalışmalar,\n" + record.applicant].join("\n\n");
  if (form.elements.status.value === statuses[0]) form.elements.status.value = statuses[1];
  editorNotice.textContent = "Taslağı düzenleyip kaydedebilirsin.";
});

element("open-email").addEventListener("click", () => {
  const record = normalize(Object.fromEntries(new FormData(form)));
  if (!record?.email || !record.subject || !record.body) {
    editorNotice.textContent = "Alıcı e-postasını, konuyu ve metni doldur.";
    return;
  }
  const recipient = encodeURIComponent(record.email).replace("%40", "@");
  const draftLink = "mailto:" + recipient + "?subject=" + encodeURIComponent(record.subject) + "&body=" + encodeURIComponent(record.body);
  window.location.href = draftLink;
  editorNotice.textContent = "CV’ni e-posta uygulamanda ekleyebilirsin.";
});

element("research-form").addEventListener("submit", async event => {
  event.preventDefault();
  const request = element("research-request").value.trim();
  const researchNotice = element("research-notice");
  if (!request) {
    researchNotice.textContent = "Önce araştırma talebini yaz.";
    return;
  }
  const prompt = [
    request,
    "Araştırmayı sen yap. Resmî şirket sitelerini ve yerleşke dizinlerini kullan. Uygun şirketler için ilçeyi, faaliyet alanını, yayımlanmış başvuru adresini veya kariyer sayfasını ve kaynağı kaydet. Aynı şirketi veya adresi yineleme. Açık ilan şartı koyma.",
    'Intern Search’e aktarılacak bir JSON dosyası hazırla. Biçim: {"schemaVersion":1,"companies":[{"company":"","city":"","area":"","email":"","source":"","notes":"","interest":"","subject":"","body":""}]}. Her şirket için city alanına ilçe veya yerleşkeyi, source alanına doğrulama bağlantısını, interest alanına belgelenmiş çalışma konusunu yaz. E-posta adresi yoksa email boş kalsın. Bir CV paylaşılmışsa gerçek deneyimi ilgili şirketin işiyle eşleştiren gönüllü staj taslaklarını yaz. Araştırma talebi tek başına gönderim yetkisi vermez.',
  ].join("\n\n");
  const output = element("research-output");
  output.value = prompt;
  element("research-output-label").hidden = false;
  try {
    await navigator.clipboard.writeText(prompt);
    researchNotice.textContent = "Talep kopyalandı. Codex sohbetine yapıştır.";
  } catch {
    output.focus();
    output.select();
    researchNotice.textContent = "Seçili talebi kopyalayıp Codex sohbetine yapıştır.";
  }
});

element("import-button").addEventListener("click", () => element("import-file").click());
element("import-file").addEventListener("change", async event => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    const content = (await file.text()).replace(/^\uFEFF/, "");
    const data = file.name.toLowerCase().endsWith(".csv") ? importCsv(content) : JSON.parse(content);
    const records = Array.isArray(data) ? data : data?.companies ?? data?.drafts;
    if (!Array.isArray(records)) throw new Error("Kayıt listesi bulunamadı.");
    const existing = new Set(companies.map(companyKey));
    const added = [];
    let skipped = 0;
    for (const raw of records) {
      const record = normalize(raw);
      if (!record || existing.has(companyKey(record))) {
        skipped++;
        continue;
      }
      existing.add(companyKey(record));
      added.push(record);
    }
    if (added.length) commit([...companies, ...added]);
    notice.textContent = added.length + " kayıt eklendi. " + skipped + " boş veya yinelenen kayıt atlandı.";
  } catch (error) {
    notice.textContent = "Liste içe aktarılamadı. " + error.message;
  } finally {
    event.target.value = "";
  }
});

element("export-button").addEventListener("click", () => {
  const backup = new Blob([JSON.stringify({ schemaVersion: 1, companies }, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(backup);
  const link = document.createElement("a");
  link.href = url;
  link.download = "intern-search-export-" + new Date().toISOString().slice(0, 10) + ".json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
