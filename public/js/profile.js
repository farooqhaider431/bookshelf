requireLogin();

if (user) api("GET", "/me").then(function (me) {
  el("name").value = me.name;
  el("shelfPublic").checked = me.shelfPublic;
}).catch(function (err) { say(err.message); });

onSubmit(async function () {
  var me = await api("PUT", "/me", {
    name: el("name").value,
    shelfPublic: el("shelfPublic").checked,
    currentPassword: el("currentPassword").value,
    newPassword: el("newPassword").value
  });
  user.name = me.name;
  localStorage.setItem("user", JSON.stringify(user));
  drawLayout();
  el("currentPassword").value = el("newPassword").value = "";
  say("Saved.");
});
