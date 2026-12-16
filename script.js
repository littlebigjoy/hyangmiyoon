"use strict";

document.documentElement.classList.add("js");

// 모바일 메뉴는 링크 선택, 바깥쪽 클릭, Escape 키로 닫힙니다.
const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#navigation");
const narrowNavigation = window.matchMedia("(max-width: 54rem)");

function setMenu(open) {
  navigation.classList.toggle("is-open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.querySelector(".sr-only").textContent = open ? "메뉴 닫기" : "메뉴 열기";
}

menuButton.addEventListener("click", () => setMenu(!navigation.classList.contains("is-open")));
narrowNavigation.addEventListener("change", () => setMenu(false));
navigation.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (!link || !navigation.classList.contains("is-open")) return;
  setMenu(false);
  document.querySelector(link.hash)?.focus({ preventScroll: true });
});
document.addEventListener("click", (event) => {
  if (!event.target.closest(".site-header")) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && navigation.classList.contains("is-open")) {
    setMenu(false);
    menuButton.focus();
  }
});

const topButton = document.querySelector(".top-button");
function updateTopButton() {
  topButton.hidden = window.scrollY < 280 && document.activeElement !== topButton;
}
window.addEventListener("scroll", updateTopButton, { passive: true });
topButton.addEventListener("click", () => {
  document.querySelector(".site-header .brand").focus({ preventScroll: true });
});
topButton.addEventListener("blur", () => window.requestAnimationFrame(updateTopButton));
updateTopButton();

// 갤러리 이미지는 원본 이미지 링크를 그대로 사용합니다.
const galleryItems = [...document.querySelectorAll(".gallery-link")];
const dialog = document.querySelector("#material-dialog");
const largeImage = document.querySelector("#material-image");
const imageTitle = document.querySelector("#material-title");
const imageCaption = document.querySelector("#material-caption");
const imageCount = document.querySelector("#material-count");
let currentImage = 0;
let galleryTrigger;

function showMaterial(index) {
  currentImage = (index + galleryItems.length) % galleryItems.length;
  const item = galleryItems[currentImage];
  const caption = item.parentElement.querySelector("figcaption");
  imageTitle.textContent = caption.querySelector("strong").textContent;
  imageCaption.textContent = caption.querySelector("span").textContent;
  largeImage.alt = item.querySelector("img").alt;
  largeImage.src = item.href;
  imageCount.textContent = `${currentImage + 1} / ${galleryItems.length}`;
}

galleryItems.forEach((item, index) => {
  item.addEventListener("click", (event) => {
    if (typeof dialog.showModal !== "function" || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    galleryTrigger = item;
    showMaterial(index);
    dialog.showModal();
    document.body.classList.add("dialog-open");
  });
});
document.querySelector("#material-prev").addEventListener("click", () => showMaterial(currentImage - 1));
document.querySelector("#material-next").addEventListener("click", () => showMaterial(currentImage + 1));
dialog.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") showMaterial(currentImage - 1);
  if (event.key === "ArrowRight") showMaterial(currentImage + 1);
});
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener("close", () => {
  document.body.classList.remove("dialog-open");
  galleryTrigger?.focus({ preventScroll: true });
});

// 이달의 강의 이름은 메인 페이지 제목과 문의 항목에 함께 반영합니다.
const inquiry = document.querySelector("#inquiry");
const course = document.querySelector("#preferred-course");
const monthlyTitle = document.querySelector("#monthly .feature h3").textContent.trim();
course.querySelector('option[value="monthly"]').textContent = monthlyTitle;

document.querySelectorAll("[data-course]").forEach((link) => {
  link.addEventListener("click", (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    course.value = link.dataset.course;
    resetCopyFeedback();
  });
});

// index.html의 문의 폼 data-email에 공개 이메일을 입력하면 메일 앱 작성 기능이 켜집니다.
const publicEmail = inquiry.dataset.email.trim();
const emailButton = document.querySelector("#email-inquiry");
const copyButton = inquiry.querySelector('button[type="submit"]');
const institution = inquiry.elements.namedItem("institution");
const statusLine = document.querySelector("#form-status");
const fallback = document.querySelector("#copy-fallback");
const fallbackText = document.querySelector("#fallback-text");
emailButton.hidden = !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(publicEmail);
copyButton.disabled = false;

function resetCopyFeedback() {
  statusLine.textContent = "";
  fallback.hidden = true;
}

function messageText() {
  const data = new FormData(inquiry);
  const items = [
    ["기관명", data.get("institution")],
    ["교육 대상", data.get("audience")],
    ["희망 강의", course.value ? course.selectedOptions[0].textContent : ""],
    ["예상 인원", data.get("size") ? `${data.get("size")}명` : ""],
    ["희망 일정", data.get("period")],
  ];
  const fields = items.map(([label, value]) => `${label}: ${String(value ?? "").trim() || "협의"}`);
  return ["[윤쌤클래스 출강 문의]", "", ...fields, "", "문의 내용", String(data.get("message")).trim() || "협의"].join("\n");
}

function validateInquiry() {
  institution.setCustomValidity(institution.value.trim() ? "" : "기관명을 입력해 주세요.");
  return inquiry.reportValidity();
}

inquiry.addEventListener("input", () => {
  institution.setCustomValidity("");
  resetCopyFeedback();
});
inquiry.addEventListener("change", resetCopyFeedback);
inquiry.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!validateInquiry()) return;
  const message = messageText();
  try {
    await navigator.clipboard.writeText(message);
    statusLine.textContent = "문의 내용을 복사했습니다. 보내실 곳에 붙여넣으세요.";
  } catch {
    fallback.hidden = false;
    fallbackText.value = message;
    fallbackText.focus();
    fallbackText.select();
    statusLine.textContent = "아래에 선택된 내용을 복사해 주세요. PC에서는 Ctrl+C 또는 Command+C를 누르면 됩니다.";
  }
});
emailButton.addEventListener("click", () => {
  if (!validateInquiry()) return;
  const subject = encodeURIComponent("윤쌤클래스 출강 문의");
  const message = encodeURIComponent(messageText());
  window.location.href = `mailto:${encodeURIComponent(publicEmail).replace("%40", "@")}?subject=${subject}&body=${message}`;
});
