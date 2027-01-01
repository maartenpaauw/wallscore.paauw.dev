const footer = document.querySelector(".end");
const under = document.createElement("div");
under.className = "under";
document.body.append(under);
new IntersectionObserver(([entry]) => footer.classList.toggle("on", entry.isIntersecting), {
  rootMargin: "0px 0px -30px",
}).observe(footer);
