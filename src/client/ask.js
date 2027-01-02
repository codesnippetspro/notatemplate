// The parts of the page that talk to a model. Only when somebody presses the button.
import { $, say } from "./theme.js";
export async function ask(job, args) { let r, j; try { r = await fetch(`/api/${job}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(args) }); j = await r.json(); } catch { throw new Error("We couldn't reach our own server. Check your connection and try again."); } if (!r.ok) throw new Error(j.error); return j.data; }
export const left = (n) => (n > 0 ? ` ${n} more today.` : " That was the last one for today.");
/** Any photo becomes a JPG of at most 1,100 pixels. Smaller, and without the place where it was taken. */
export async function shrink(file, max = 1100) { const b = await createImageBitmap(file), k = Math.min(1, max / Math.max(b.width, b.height)), c = document.createElement("canvas"); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0, c.width, c.height); return c.toDataURL("image/jpeg", .8); }
/** One button that listens and writes down what it hears in a field. */
export function mic(button, field, status, done) {
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return (button.hidden = true); let rec = null, old = button.textContent;
  button.addEventListener("click", async () => {
    if (rec) return rec.stop(); let stream; try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { return say(status, "We can't hear you. Your browser didn't give us the microphone, and typing works too."); }
    const parts = [], t0 = Date.now(), type = ["audio/webm;codecs=opus", "audio/mp4", "audio/ogg"].find((t) => MediaRecorder.isTypeSupported(t)); rec = new MediaRecorder(stream, { ...(type ? { mimeType: type } : {}), audioBitsPerSecond: 24000 }); const stop = setTimeout(() => rec?.stop(), 45000);
    rec.ondataavailable = (e) => e.data.size && parts.push(e.data); button.setAttribute("aria-pressed", "true"); say(button, "Done talking"); say(status, "We're listening. Say what you're making.");
    rec.onstop = async () => { clearTimeout(stop); stream.getTracks().forEach((t) => t.stop()); rec = null; button.setAttribute("aria-pressed", "false"); say(button, old); button.disabled = true; say(status, "Writing that down..."); try { const r = new FileReader(); r.readAsDataURL(new Blob(parts)); await new Promise((q) => (r.onload = q)); const d = await ask("listen", { audio: r.result.split(",")[1] || "", seconds: Math.round((Date.now() - t0) / 1000) }); field.value = d.text.slice(0, field.maxLength > 0 ? field.maxLength : 300); field.dispatchEvent(new Event("input", { bubbles: true })); say(status, "Is that what you said? Change it if we misheard." + left(d.left)); done?.(d); } catch (e) { say(status, e.message); } button.disabled = false; }; rec.start();
  });
}
