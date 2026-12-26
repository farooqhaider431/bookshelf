onSubmit(async function () {
  var data = await api("POST", "/auth/forgot", { email: el("email").value });
  say(data.message);
});
