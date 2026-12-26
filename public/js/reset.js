var resetToken = new URLSearchParams(location.search).get("token");

onSubmit(async function () {
  var data = await api("POST", "/auth/reset", { token: resetToken, password: el("password").value });
  el("form").reset();
  say(data.message + ". You can sign in now.");
});
