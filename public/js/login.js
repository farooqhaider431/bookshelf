onSubmit(async function () {
  saveLogin(await api("POST", "/auth/login", { email: el("email").value, password: el("password").value }));
});
