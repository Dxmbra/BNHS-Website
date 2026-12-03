function toggleStaffChat() {
  const box = document.getElementById("staffChatBox");
  if (!box) return;
  box.classList.toggle("open");
  if (box.classList.contains("open")) {
    const input = document.getElementById("chatInput");
    if (input) input.focus();
    scrollToBottom();
  }
}

function openStaffChat() {
  const box = document.getElementById("staffChatBox");
  if (!box) return;
  box.classList.add("open");
  const input = document.getElementById("chatInput");
  if (input) input.focus();
  scrollToBottom();
}

function toggleMaximizeChat() {
  const box = document.getElementById("staffChatBox");
  if (!box) return;
  box.classList.toggle("maximized");
  scrollToBottom();
}

function toggleMinimizeChat() {
  const box = document.getElementById("staffChatBox");
  if (!box) return;
  box.classList.remove("open");
  box.classList.remove("maximized");
}

function scrollToBottom() {
  const container = document.getElementById("chatMessages");
  if (container) {
    container.scrollTop = container.scrollHeight;
  }
}

function saveMessagesToStorage() {
  const container = document.getElementById("chatMessages");
  if (!container) return;
  localStorage.setItem("bnhs_chat_history", container.innerHTML);
}

function loadMessagesFromStorage() {
  const container = document.getElementById("chatMessages");
  if (!container) return;
  const savedHistory = localStorage.getItem("bnhs_chat_history");
  if (savedHistory) {
    container.innerHTML = savedHistory;
  }
  scrollToBottom();
}

function clearChatHistory() {
  localStorage.removeItem("bnhs_chat_history");
  const container = document.getElementById("chatMessages");
  if (container) {
    container.innerHTML = `
      <div class="chat-msg staff">
        <img src="images/logo.png" alt="BNHS Logo" class="chat-staff-avatar" />
        <span>Magandang araw! Welcome to Bulusan National High School. How can our staff help you with enrollment or school concerns today?</span>
      </div>
    `;
  }
}

function appendMessage(text, sender) {
  const container = document.getElementById("chatMessages");
  if (!container) return;
  const msg = document.createElement("div");
  msg.className = "chat-msg " + sender;
  
  if (sender === "staff") {
    const avatar = document.createElement("img");
    avatar.src = "images/logo.png";
    avatar.alt = "BNHS Logo";
    avatar.className = "chat-staff-avatar";
    
    const textSpan = document.createElement("span");
    textSpan.textContent = text;
    
    msg.appendChild(avatar);
    msg.appendChild(textSpan);
  } else {
    msg.textContent = text;
  }

  container.appendChild(msg);
  scrollToBottom();
  saveMessagesToStorage();
}

function getStaffReply(query) {
  const q = query.toLowerCase();
  if (q.includes("requirement") || q.includes("enroll")) {
    return "For enrollment, please prepare your PSA Birth Certificate, SF9 (Report Card), Good Moral Certificate, and accomplished Learner Enrollment Survey Form (LESF). You may visit the BNHS Registrar Office or message our official Facebook page for schedule details.";
  }
  if (
    q.includes("track") ||
    q.includes("strand") ||
    q.includes("stem") ||
    q.includes("abm") ||
    q.includes("humss") ||
    q.includes("tvl")
  ) {
    return "BNHS offers Junior High School (Grades 7–10) and Senior High School under the Academic Track (STEM, ABM, HUMSS) and the Technical-Vocational-Livelihood (TVL) Track.";
  }
  if (q.includes("schedule") || q.includes("office") || q.includes("time")) {
    return "The BNHS Admin and Registrar Offices are open Monday to Friday, from 8:00 AM to 5:00 PM.";
  }
  return "Thank you for your message! Our admissions staff has noted your concern. For faster live assistance from a staff member, you can also click the Messenger link below to chat directly with our official page.";
}

function sendQuickInquiry(topic) {
  appendMessage(topic, "user");
  setTimeout(function () {
    appendMessage(getStaffReply(topic), "staff");
  }, 450);
}

function handleChatSubmit(event) {
  event.preventDefault();
  const input = document.getElementById("chatInput");
  if (!input) return;
  const text = input.value.trim();
  if (!text) return;
  appendMessage(text, "user");
  input.value = "";
  setTimeout(function () {
    appendMessage(getStaffReply(text), "staff");
  }, 450);
}

document.addEventListener("DOMContentLoaded", function () {
  loadMessagesFromStorage();

  const chatBox = document.getElementById("staffChatBox");
  const chatHeader = document.getElementById("chatHeader");
  
  if (!chatBox || !chatHeader) return;

  let isDragging = false;
  let startX, startY, initialLeft, initialTop;

  chatHeader.addEventListener("mousedown", function (e) {
    if (chatBox.classList.contains("maximized") || e.target.closest("button")) return;
    isDragging = true;
    startX = e.clientX;
    startY = e.clientY;
    
    const rect = chatBox.getBoundingClientRect();
    chatBox.style.left = rect.left + "px";
    chatBox.style.top = rect.top + "px";
    chatBox.style.bottom = "auto";
    chatBox.style.right = "auto";
    
    initialLeft = rect.left;
    initialTop = rect.top;
    
    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);
  });

  function onMouseMove(e) {
    if (!isDragging) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;

    const maxLeft = window.innerWidth - chatBox.offsetWidth;
    const maxTop = window.innerHeight - chatBox.offsetHeight;

    const clampedLeft = Math.max(0, Math.min(initialLeft + dx, maxLeft));
    const clampedTop = Math.max(0, Math.min(initialTop + dy, maxTop));

    chatBox.style.left = clampedLeft + "px";
    chatBox.style.top = clampedTop + "px";
  }

  function onMouseUp() {
    isDragging = false;
    document.removeEventListener("mousemove", onMouseMove);
    document.removeEventListener("mouseup", onMouseUp);
  }

  window.addEventListener("resize", function () {
    if (!chatBox.classList.contains("open") || chatBox.classList.contains("maximized")) return;
    if (chatBox.style.left && chatBox.style.top) {
      const maxLeft = Math.max(0, window.innerWidth - chatBox.offsetWidth);
      const maxTop = Math.max(0, window.innerHeight - chatBox.offsetHeight);
      const currentLeft = parseFloat(chatBox.style.left);
      const currentTop = parseFloat(chatBox.style.top);
      chatBox.style.left = Math.max(0, Math.min(currentLeft, maxLeft)) + "px";
      chatBox.style.top = Math.max(0, Math.min(currentTop, maxTop)) + "px";
    }
  });
});