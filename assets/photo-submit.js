(() => {
  "use strict";
  const ENDPOINT = "https://script.google.com/macros/s/AKfycbz30aSOi61tTRCFNkz9CodAJvdugf0BLPEboNZMN1-EloDMETjkHUop12aAvOh_nv9DYA/exec";
  const MAX_BYTES = 8 * 1024 * 1024;
  const allowed = new Set(["image/jpeg", "image/png", "image/webp"]);
  const style = document.createElement("style");
  style.textContent = `
    .photo-submit-wrap{margin:1.5rem 0 2rem;text-align:center}
    .photo-submit-btn{display:inline-flex;align-items:center;justify-content:center;gap:.55rem;padding:.8rem 1.35rem;border:1px solid var(--primary);background:var(--primary);color:var(--on-primary);font:600 1rem var(--font-body);cursor:pointer}
    .photo-submit-btn:hover{filter:brightness(1.12)}
    .photo-submit-modal{position:fixed;inset:0;z-index:100010;background:rgba(24,20,17,.72);display:none;align-items:center;justify-content:center;padding:1rem}
    .photo-submit-modal.open{display:flex}
    .photo-submit-card{width:min(100%,620px);max-height:92vh;overflow:auto;background:var(--background);color:var(--on-surface);border:1px solid var(--outline);padding:clamp(1rem,3vw,2rem);box-shadow:0 16px 60px #0006}
    .photo-submit-card h2{margin:0 2rem 1rem 0}
    .photo-submit-form label{display:block;font-weight:600;margin:.85rem 0 .3rem}
    .photo-submit-form input:not([type=checkbox]),.photo-submit-form textarea{width:100%;padding:.7rem;border:1px solid var(--outline-variant);background:var(--surface-container-low);color:var(--on-surface);font:inherit}
    .photo-submit-form textarea{min-height:90px;resize:vertical}
    .photo-submit-actions{display:flex;gap:.7rem;flex-wrap:wrap;margin-top:1rem}
    .photo-submit-status{margin-top:1rem;padding:.7rem;background:var(--surface-container);display:none}
    .photo-submit-status.show{display:block}
    .photo-submit-close{float:right;border:0;background:transparent;color:var(--on-surface);font-size:1.5rem;cursor:pointer}
    .photo-submit-hp{position:absolute!important;left:-10000px!important;width:1px!important;height:1px!important;overflow:hidden!important}
  `;
  document.head.appendChild(style);

  function mount() {
    const grid = document.getElementById("photo-grid");
    if (!grid || document.getElementById("photo-submit-open")) return;
    const wrap = document.createElement("div");
    wrap.className = "photo-submit-wrap";
    wrap.innerHTML = '<button id="photo-submit-open" type="button" class="photo-submit-btn">＋ Предложить семейное фото</button><p style="margin:.5rem auto 0;color:var(--on-surface-variant);font-size:.9rem">Помогите сохранить семейную фотолетопись. Все материалы проверяются перед публикацией.</p>';
    grid.parentNode.insertBefore(wrap, grid);

    const modal = document.createElement("div");
    modal.className = "photo-submit-modal";
    modal.id = "photo-submit-modal";
    modal.innerHTML = `
      <div class="photo-submit-card" role="dialog" aria-modal="true" aria-labelledby="photo-submit-title">
        <button class="photo-submit-close" type="button" aria-label="Закрыть">×</button>
        <h2 id="photo-submit-title">Предложить семейное фото</h2>
        <p>Заполните известные сведения. Необязательные поля можно оставить пустыми.</p>
        <form class="photo-submit-form" id="photo-submit-form">
          <label for="ps-file">Фотография (JPEG, PNG или WebP; до 8 МБ) *</label>
          <input id="ps-file" name="photo" type="file" accept="image/jpeg,image/png,image/webp" required>
          <label for="ps-person">Кто изображён?</label><input id="ps-person" name="person" maxlength="250">
          <label for="ps-date">Примерная дата или годы</label><input id="ps-date" name="date" maxlength="100" placeholder="Например, около 1950 года">
          <label for="ps-place">Место съёмки</label><input id="ps-place" name="place" maxlength="200">
          <label for="ps-comment">Комментарий и источник фотографии</label><textarea id="ps-comment" name="comment" maxlength="1500"></textarea>
          <label class="photo-submit-hp" aria-hidden="true">Не заполняйте<input name="website" tabindex="-1" autocomplete="off"></label>
          <label style="display:flex;align-items:flex-start;gap:.55rem;font-weight:400"><input name="consent" type="checkbox" required style="margin-top:.35rem"> Я имею право передать эту фотографию семейному архиву и согласен(на) на её рассмотрение администратором. Понимаю, что публикация возможна только после проверки.</label>
          <div class="photo-submit-actions"><button class="photo-submit-btn" type="submit">Отправить фотографию</button><button class="photo-submit-btn" type="button" data-cancel style="background:transparent;color:var(--primary)">Отмена</button></div>
          <div class="photo-submit-status" id="photo-submit-status" role="status" aria-live="polite"></div>
        </form>
      </div>`;
    document.body.appendChild(modal);
    const close = () => modal.classList.remove("open");
    wrap.querySelector("button").addEventListener("click", () => modal.classList.add("open"));
    modal.querySelector(".photo-submit-close").addEventListener("click", close);
    modal.querySelector("[data-cancel]").addEventListener("click", close);
    modal.addEventListener("click", e => { if (e.target === modal) close(); });
    document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });

    const form = modal.querySelector("form");
    const status = modal.querySelector("#photo-submit-status");
    form.addEventListener("submit", async e => {
      e.preventDefault();
      const file = form.photo.files[0];
      if (!file) return;
      if (!allowed.has(file.type) || file.size > MAX_BYTES) {
        status.textContent = "Проверьте формат и размер: JPEG, PNG или WebP, не более 8 МБ.";
        status.classList.add("show"); return;
      }
      if (ENDPOINT.includes("PASTE_GOOGLE")) {
        status.textContent = "Форма подготовлена, но ещё не подключена к Google Drive. После настройки адреса скрипта отправка станет доступна.";
        status.classList.add("show"); return;
      }
      const submit = form.querySelector('[type="submit"]');
      submit.disabled = true; submit.textContent = "Отправляем…";
      try {
        const data = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result).split(",")[1]);
          reader.onerror = reject; reader.readAsDataURL(file);
        });
        const payload = {
          filename: file.name, mimeType: file.type, data,
          person: form.person.value.trim(), date: form.date.value.trim(),
          place: form.place.value.trim(), comment: form.comment.value.trim(),
          website: "", // Never send browser-autofilled values from the hidden honeypot field.
          consent: form.consent.checked,
          submittedAt: Date.now()
        };
        // Apps Script ContentService may return an opaque cross-origin response.
        // Do not display a false server-confirmed success; explain the limitation.
        await fetch(ENDPOINT, {method:"POST", mode:"no-cors", headers:{"Content-Type":"text/plain;charset=utf-8"}, body:JSON.stringify(payload)});
        status.textContent = "Запрос передан. Поскольку Google не возвращает браузеру подтверждение при таком способе отправки, проверьте, пожалуйста, что администратор получил уведомление. Если уведомления нет, отправьте форму повторно.";
      } catch (err) {
        status.textContent = "Не удалось передать фотографию. Проверьте подключение и попробуйте ещё раз.";
      } finally {
        status.classList.add("show"); submit.disabled = false; submit.textContent = "Отправить фотографию";
      }
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();