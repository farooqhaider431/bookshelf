onSubmit(async function () {
  saveLogin(await api("POST", "/auth/signup", {
    name: el("name").value, email: el("email").value, password: el("password").value
  }));
});
