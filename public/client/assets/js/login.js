
window.onload = () => {
  google.accounts.id.initialize({
    client_id: "525423506981-bcg2opfo4ejt0urpselt3tqbfm51i6gn.apps.googleusercontent.com",
    callback: handleGoogleLogin
  });

  google.accounts.id.renderButton(
    document.getElementById("google-login-btn"),
    {
      theme: "outline",
      size: "large",
      width: 250
    }
  );
};

function handleGoogleLogin(response) {
  fetch("/auth/google", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token: response.credential })
  })
  .then(res => res.json())
  .then(data => {
    if (data.success && data.role === "user") {
      window.location.href = "/";
    } 
    else if (data.success && data.role === "admin") { 
      window.location.href = "/admin/dashboard";
    } 
    else if (!data.success) {
      alert(data.message);
    }
  });
}

