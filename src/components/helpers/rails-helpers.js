export const redirectToRails = _ => {
    const jwt = localStorage.getItem("jwt")
    if (!jwt) return
    window.location.href = `${REDIRECT_URL}?jwt=${jwt}`
  }