/* Email signup (Mailchimp). Renders into <div id="signup"></div> on each page. */
(function () {
  var MC_URL = "https://screamblakefoster.us6.list-manage.com/subscribe/post-json";
  var MC_U = "a3a3f81e7cd56967dae54289f";
  var MC_ID = "59724b39c0";
  var MC_FID = "000a35e3f0";
  var HONEYPOT = "b_" + MC_U + "_" + MC_ID;

  var mount = document.getElementById("signup");
  if (!mount) return;

  var style = document.createElement("style");
  style.textContent =
    ".signup{max-width:520px;margin:40px auto 10px;padding:0 30px;text-align:center;font-family:\"Helvetica Neue\",Helvetica,Arial,sans-serif;color:#fff}" +
    ".signup h2{font-size:22px;font-weight:400;margin:0 0 8px}" +
    ".signup p{color:#8c8c8c;font-size:13px;margin:0 0 18px}" +
    ".signup form{display:flex;gap:10px}" +
    ".signup input[type=email]{flex:1;min-width:0;background:transparent;border:1px solid #555;border-radius:999px;color:#fff;font:inherit;font-size:14px;padding:12px 18px;outline:none}" +
    ".signup input[type=email]:focus{border-color:#fff}" +
    ".signup button{background:#fff;color:#000;border:0;border-radius:999px;font:inherit;font-size:14px;padding:12px 22px;cursor:pointer;transition:opacity .2s ease}" +
    ".signup button:hover{opacity:.75}" +
    ".signup button:disabled{opacity:.5;cursor:default}" +
    ".signup .hp{position:absolute;left:-5000px}" +
    ".signup .msg{font-size:13px;min-height:18px;margin-top:12px;color:#8c8c8c}" +
    ".signup .msg.ok{color:#fff}" +
    "@media (max-width:500px){.signup form{flex-direction:column}}";
  document.head.appendChild(style);

  mount.innerHTML =
    '<section class="signup" aria-labelledby="signup-title">' +
      '<h2 id="signup-title">Stay in the loop</h2>' +
      "<p>First dibs on new merch, shows, and music before anyone else.</p>" +
      '<form novalidate>' +
        '<label for="signup-email" class="hp">Email address</label>' +
        '<input type="email" id="signup-email" name="EMAIL" placeholder="Email address" autocomplete="email" required>' +
        '<div class="hp" aria-hidden="true"><input type="text" name="' + HONEYPOT + '" tabindex="-1" value=""></div>' +
        '<button type="submit">Sign up</button>' +
      "</form>" +
      '<div class="msg" role="status" aria-live="polite"></div>' +
    "</section>";

  var form = mount.querySelector("form");
  var email = mount.querySelector("#signup-email");
  var button = mount.querySelector("button");
  var msg = mount.querySelector(".msg");

  function show(text, ok) {
    msg.textContent = text;
    msg.className = ok ? "msg ok" : "msg";
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var value = email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      show("Enter a valid email address.");
      return;
    }

    button.disabled = true;
    show("Signing you up…");

    var cb = "mcSignup" + Date.now();
    var script = document.createElement("script");
    var done = false;

    window[cb] = function (res) {
      done = true;
      button.disabled = false;
      delete window[cb];
      script.remove();
      if (res && res.result === "success") {
        form.reset();
        show("You're in. Check your inbox to confirm.", true);
      } else {
        var text = (res && res.msg ? String(res.msg) : "").replace(/<[^>]*>/g, "");
        if (/already subscribed/i.test(text)) {
          show("You're already on the list.", true);
        } else if (/too many/i.test(text)) {
          show("Too many tries. Give it a few minutes.");
        } else {
          show("Something went wrong. Try again.");
        }
      }
    };

    var hp = form.querySelector('input[name="' + HONEYPOT + '"]').value;
    script.src =
      MC_URL +
      "?u=" + MC_U +
      "&id=" + MC_ID +
      "&f_id=" + MC_FID +
      "&EMAIL=" + encodeURIComponent(value) +
      "&" + HONEYPOT + "=" + encodeURIComponent(hp) +
      "&c=" + cb;
    script.onerror = function () {
      if (done) return;
      button.disabled = false;
      delete window[cb];
      show("Something went wrong. Try again.");
    };
    document.body.appendChild(script);
  });
})();
