const socket = io();
const nickName = prompt("Type your nick name!");
let typingTimeout;

socket.emit("join", nickName);

const form = document.getElementById("form");
const input = document.getElementById("input");
const messages = document.getElementById("messages");
const typingEl = document.getElementById("typing");
const usersEl = document.getElementById("users");

// Add Message Function
const addMessage = (msg) => {
  const li = document.createElement("li");
  li.textContent = msg;
  messages.appendChild(li);
  messages.scrollTop = messages.scrollHeight;
};

// When Submit
form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!input.value) return;

  addMessage(`You: ${input.value}`);
  socket.emit("chat:message", input.value);
  input.value = "";
  socket.on("stopTyping");
});

// When Typing
input.addEventListener("input", () => {
  socket.emit("typing");

  clearInterval(typingTimeout);

  typingTimeout = setTimeout(() => {
    socket.emit("stopTyping");
  }, 1000);
});

// Send Message
socket.on("chat:message", ({ user, message }) =>
  addMessage(`${user}: ${message}`)
);

// User is Online
socket.on("user:connect", (user) => addMessage(`${user} connected`));

// User is Offline
socket.on("user:disconnect", (user) => addMessage(`${user} diconnectd`));

// User is Typing
socket.on("typing", (user) => (typingEl.textContent = `${user} is typing...`));

// User stopped Typing
socket.emit("stopTyping", (user) => (typingEl.textContent = ``));

// Select User to sen as a Private
socket.on("users:list", (users) => {
  usersEl.innerHTML = "";
  users.forEach((u) => {
    const li = document.createElement("li");
    li.textContent = u;
    li.onclick = () => {
      const msg = prompt(`Private message to ${u}`);
      if (msg) socket.emit("private:message", { to: u, message: msg });
    };
    usersEl.appendChild(li);
  });
});

// Send Private Message to user
socket.on("private:message", ({ from, message }) => {
  addMessage(`(Private) ${from}: ${message}`);
});
