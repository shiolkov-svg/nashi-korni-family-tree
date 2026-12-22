/**
 * Nashi Korni — visitor photo submissions.
 * Deploy as a Web App: Execute as "Me"; access "Anyone".
 * Configure the recipient below before deployment. Keep this project private.
 */
const CONFIG = {
  NOTIFY_EMAIL: "PASTE_ADMIN_EMAIL_HERE",
  FOLDER_NAME: "Новые фотографии — на проверку",
  MAX_BYTES: 8 * 1024 * 1024
};

function doPost(e) {
  try {
    const p = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    if (p.website) return json_({ ok: true }); // honeypot
    if (p.consent !== true) throw new Error("Не получено согласие на передачу фотографии.");
    if (!p.data || !p.filename || !p.mimeType) throw new Error("Фотография не приложена.");
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (allowed.indexOf(p.mimeType) < 0) throw new Error("Недопустимый формат файла.");
    const bytes = Utilities.base64Decode(p.data);
    if (!bytes.length || bytes.length > CONFIG.MAX_BYTES) throw new Error("Размер фотографии превышает 8 МБ.");
    const safeName = String(p.filename).replace(/[\\/:*?"<>|\r\n]/g, "_").slice(0, 120) || "family-photo";
    const folder = getOrCreateFolder_();
    const blob = Utilities.newBlob(bytes, p.mimeType, safeName);
    const file = folder.createFile(blob); // private by default; no public sharing
    const details = [
      ["Кто изображён", p.person], ["Дата", p.date], ["Место", p.place],
      ["Комментарий", p.comment], ["Имя файла", safeName],
      ["Размер", bytes.length + " байт"], ["Файл в закрытом Drive", file.getUrl()]
    ].map(x => x[0] + ": " + (x[1] || "не указано")).join("\n");
    MailApp.sendEmail({
      to: CONFIG.NOTIFY_EMAIL,
      subject: "Новое семейное фото — требуется проверка",
      body: "На сайте предложена новая фотография. Она сохранена в закрытой папке Google Drive и не опубликована.\n\n" + details
    });
    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: String(err.message || err) });
  }
}

function getOrCreateFolder_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty("UPLOAD_FOLDER_ID");
  if (id) {
    try { return DriveApp.getFolderById(id); } catch (e) {}
  }
  const folder = DriveApp.createFolder(CONFIG.FOLDER_NAME);
  props.setProperty("UPLOAD_FOLDER_ID", folder.getId());
  return folder;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/** Run once manually to authorize Drive and Mail permissions. */
function authorizeServices() {
  getOrCreateFolder_();
  MailApp.getRemainingDailyQuota();
}
