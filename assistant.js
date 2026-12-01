(() => {
  "use strict";

  if (document.getElementById("hmk-ai-launcher")) return;

  const launcher = document.createElement("button");
  launcher.id = "hmk-ai-launcher";
  launcher.type = "button";
  launcher.setAttribute("aria-expanded", "false");
  launcher.setAttribute("aria-controls", "hmk-ai-panel");
  launcher.innerHTML = '<span class="hmk-ai-spark" aria-hidden="true">✦</span><span>Ask AI about me</span>';

  const panel = document.createElement("section");
  panel.id = "hmk-ai-panel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "Hein Min Khant AI Assistant");
  panel.setAttribute("aria-modal", "false");
  panel.hidden = true;
  panel.innerHTML = [
    '<div class="hmk-ai-header">',
      '<div class="hmk-ai-heading">Hein Min Khant · AI Assistant',
        '<span class="hmk-ai-subheading">Ask about my skills, app and work</span>',
      '</div>',
      '<button class="hmk-ai-close" type="button" aria-label="Close assistant">×</button>',
    '</div>',
    '<div class="hmk-ai-messages" aria-live="polite" aria-relevant="additions">',
      '<div class="hmk-ai-message" data-role="assistant">မင်္ဂလာပါ။ ကျွန်တော့်ရဲ့ Skills၊ Notebook App နဲ့ Portfolio အကြောင်း မေးနိုင်ပါတယ်။</div>',
    '</div>',
    '<form class="hmk-ai-form">',
      '<input class="hmk-ai-input" type="text" maxlength="1200" autocomplete="off" aria-label="Your question" placeholder="မေးခွန်းရိုက်ထည့်ပါ..." required>',
      '<button class="hmk-ai-send" type="submit">ပို့မည်</button>',
    '</form>',
    '<div class="hmk-ai-note">AI responses may contain mistakes.</div>'
  ].join("");

  document.body.append(launcher, panel);

  const closeButton = panel.querySelector(".hmk-ai-close");
  const messagesElement = panel.querySelector(".hmk-ai-messages");
  const form = panel.querySelector(".hmk-ai-form");
  const input = panel.querySelector(".hmk-ai-input");
  const sendButton = panel.querySelector(".hmk-ai-send");
  const conversation = [];

  function openPanel() {
    panel.hidden = false;
    launcher.setAttribute("aria-expanded", "true");
    input.focus();
  }

  function closePanel() {
    panel.hidden = true;
    launcher.setAttribute("aria-expanded", "false");
    launcher.focus();
  }

  function addMessage(text, role, isError) {
    const message = document.createElement("div");
    message.className = "hmk-ai-message";
    message.dataset.role = role;
    if (isError) message.dataset.error = "true";
    message.textContent = text;
    messagesElement.appendChild(message);
    messagesElement.scrollTop = messagesElement.scrollHeight;
  }

  launcher.addEventListener("click", () => {
    if (panel.hidden) openPanel();
    else closePanel();
  });

  closeButton.addEventListener("click", closePanel);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hidden) closePanel();
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question || sendButton.disabled) return;

    input.value = "";
    addMessage(question, "user", false);
    conversation.push({ role: "user", text: question });

    input.disabled = true;
    sendButton.disabled = true;
    sendButton.textContent = "…";

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: conversation.slice(-12) })
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.error || "AI ဝန်ဆောင်မှုကို ချိတ်ဆက်မရပါ။ ခဏနေမှ ပြန်စမ်းကြည့်ပါ။");
      }
      if (typeof result.reply !== "string" || !result.reply.trim()) {
        throw new Error("AI ဆီက အဖြေမရရှိခဲ့ပါ။ ထပ်မံကြိုးစားကြည့်ပါ။");
      }

      conversation.push({ role: "model", text: result.reply });
      if (conversation.length > 12) conversation.splice(0, conversation.length - 12);
      addMessage(result.reply, "assistant", false);
    } catch (error) {
      conversation.pop();
      addMessage(error.message || "ချိတ်ဆက်မှု မအောင်မြင်ပါ။", "assistant", true);
    } finally {
      input.disabled = false;
      sendButton.disabled = false;
      sendButton.textContent = "ပို့မည်";
      input.focus();
    }
  });
})();
